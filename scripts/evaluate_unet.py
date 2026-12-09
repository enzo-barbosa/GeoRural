#!/usr/bin/env python3
"""Avalia a U-Net em tiles de validação e salva métricas.

Exemplo:
    uv run python scripts/evaluate_unet.py \
      --data-dir data/processed/unet_full \
      --model models/brazil_unet.pth \
      --tiles unet_piracicaba_t0 unet_caatinga_t2 unet_rio_verde_t2 \
        unet_cerrado_t0 unet_solo_quadrilatero \
      --output outputs/experiments/E0/metrics.json
"""

from __future__ import annotations

import argparse
import hashlib
import json
import sys
import time
from datetime import UTC, datetime
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))

from src.classifiers.unet_cnn import (
    build_unet,
    load_model,
    predict_unet_proba,
    segmentation_metrics,
)
from src.config import IGNORE_LABEL, NUM_CLASSES
from src.evaluation.metrics import kappa_coefficient
from src.processing.local_features import add_local_indices_array

DEFAULT_TILES = [
    "unet_piracicaba_t0",
    "unet_caatinga_t2",
    "unet_rio_verde_t2",
    "unet_cerrado_t0",
    "unet_solo_quadrilatero",
]


def _sha256(path: Path) -> str | None:
    if not path.is_file():
        return None
    digest = hashlib.sha256()
    with path.open("rb") as file:
        for block in iter(lambda: file.read(1024 * 1024), b""):
            digest.update(block)
    return digest.hexdigest()


def _load_tile(data_dir: Path, name: str) -> tuple[np.ndarray, np.ndarray]:
    image_path = data_dir / f"{name}_image.npy"
    labels_path = data_dir / f"{name}_labels.npy"
    if not image_path.is_file() or not labels_path.is_file():
        raise FileNotFoundError(f"Tile incompleto: {name}")

    image = np.load(image_path).astype(np.float32)
    labels = np.load(labels_path).astype(np.int64)

    if image.ndim != 3:
        raise ValueError(f"Imagem inválida em {name}: shape={image.shape}")
    if image.shape[-1] == 9:
        image = add_local_indices_array(image)
    if image.shape[-1] != 15:
        raise ValueError(
            f"{name}: esperava 9 ou 15 canais, recebeu {image.shape[-1]}"
        )
    if image.shape[:2] != labels.shape:
        raise ValueError(
            f"{name}: imagem {image.shape[:2]} e labels {labels.shape} diferem"
        )
    return image, labels


def _tile_metrics(labels: np.ndarray, pred: np.ndarray) -> dict:
    valid = labels != IGNORE_LABEL
    y_true = labels[valid]
    y_pred = pred[valid]
    metrics = segmentation_metrics(
        y_true, y_pred, num_classes=NUM_CLASSES, ignore_index=IGNORE_LABEL
    )
    metrics["kappa"] = round(float(kappa_coefficient(y_true, y_pred)), 4)
    metrics["pixels"] = int(valid.sum())
    return metrics, y_true, y_pred


def parse_args(argv: list[str] | None = None) -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--data-dir", default="data/processed/unet_full")
    parser.add_argument("--model", default="models/brazil_unet.pth")
    parser.add_argument("--tiles", nargs="+", default=DEFAULT_TILES)
    parser.add_argument("--output", default="outputs/experiments/E0/metrics.json")
    parser.add_argument(
        "--dataset-zip", default="data/processed/unet_dataset_full.zip"
    )
    parser.add_argument("--patch-size", type=int, default=64)
    parser.add_argument("--stride", type=int, default=32)
    parser.add_argument("--batch-size", type=int, default=8)
    parser.add_argument("--device", choices=["auto", "cpu", "cuda"], default="auto")
    return parser.parse_args(argv)


def main(argv: list[str] | None = None) -> int:
    args = parse_args(argv)
    data_dir = Path(args.data_dir)
    model_path = Path(args.model)
    output_path = Path(args.output)

    if not data_dir.is_dir():
        print(f"Diretório de dados não encontrado: {data_dir}", file=sys.stderr)
        return 1
    if not model_path.is_file():
        print(f"Modelo não encontrado: {model_path}", file=sys.stderr)
        return 1

    device = "cpu"
    if args.device == "cuda":
        device = "cuda"
    elif args.device == "auto":
        import torch

        device = "cuda" if torch.cuda.is_available() else "cpu"

    model = build_unet(
        input_shape=(args.patch_size, args.patch_size, 15),
        num_classes=NUM_CLASSES,
    )
    model = load_model(model, str(model_path), device=device)
    print(f"Modelo: {model_path}")
    print(f"Dispositivo: {device}")
    print(f"Tiles: {', '.join(args.tiles)}")

    per_tile: dict[str, dict] = {}
    all_true: list[np.ndarray] = []
    all_pred: list[np.ndarray] = []

    for name in args.tiles:
        started = time.perf_counter()
        image, labels = _load_tile(data_dir, name)
        proba = predict_unet_proba(
            model,
            image,
            patch_size=args.patch_size,
            stride=args.stride,
            num_classes=NUM_CLASSES,
            batch_size=args.batch_size,
        )
        pred = np.argmax(proba, axis=-1)
        metrics, y_true, y_pred = _tile_metrics(labels, pred)
        metrics["seconds"] = round(time.perf_counter() - started, 2)
        metrics["shape"] = list(labels.shape)
        per_tile[name] = metrics
        all_true.append(y_true)
        all_pred.append(y_pred)
        print(
            f"{name}: acc={metrics['accuracy']:.4f} "
            f"kappa={metrics['kappa']:.4f} mIoU={metrics['miou']:.4f} "
            f"({metrics['seconds']}s)"
        )

    y_true = np.concatenate(all_true)
    y_pred = np.concatenate(all_pred)
    aggregate = segmentation_metrics(
        y_true, y_pred, num_classes=NUM_CLASSES, ignore_index=IGNORE_LABEL
    )
    aggregate["kappa"] = round(float(kappa_coefficient(y_true, y_pred)), 4)
    aggregate["pixels"] = int(y_true.size)

    payload = {
        "created_at": datetime.now(UTC).isoformat(),
        "model": str(model_path),
        "model_sha256": _sha256(model_path),
        "dataset_zip": str(args.dataset_zip),
        "dataset_zip_sha256": _sha256(Path(args.dataset_zip)),
        "tiles": args.tiles,
        "per_tile": per_tile,
        "aggregate": aggregate,
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(
        json.dumps(payload, indent=2, ensure_ascii=False),
        encoding="utf-8",
    )

    print()
    print("Agregado:")
    print(
        f"  acurácia={aggregate['accuracy']:.4f} "
        f"kappa={aggregate['kappa']:.4f} "
        f"mIoU={aggregate['miou']:.4f} "
        f"macro_f1={aggregate['macro_f1']:.4f}"
    )
    for name, value in aggregate["f1"].items():
        print(f"  F1 {name}: {value:.4f}")
    print(f"Métricas salvas em: {output_path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
