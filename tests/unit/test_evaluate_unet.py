"""Testes do script de avaliação do baseline U-Net."""

import numpy as np
import pytest

from scripts.evaluate_unet import _load_tile


def _write_tile(directory, name, channels=9):
    image = np.zeros((16, 16, channels), dtype=np.float32)
    labels = np.zeros((16, 16), dtype=np.int64)
    np.save(directory / f"{name}_image.npy", image)
    np.save(directory / f"{name}_labels.npy", labels)


def test_load_tile_adds_local_indices(tmp_path):
    _write_tile(tmp_path, "unet_test")

    image, labels = _load_tile(tmp_path, "unet_test")

    assert image.shape == (16, 16, 15)
    assert labels.shape == (16, 16)


def test_load_tile_rejects_unknown_channel_count(tmp_path):
    _write_tile(tmp_path, "unet_test", channels=7)

    with pytest.raises(ValueError, match="9 ou 15 canais"):
        _load_tile(tmp_path, "unet_test")
