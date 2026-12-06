"""Geração do relatório PDF de uma classificação."""

from __future__ import annotations

import io
from datetime import UTC, datetime
from typing import Any
from xml.sax.saxutils import escape

from PIL import Image as PILImage
from reportlab.graphics.charts.barcharts import HorizontalBarChart
from reportlab.graphics.shapes import Drawing
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import cm
from reportlab.platypus import (
    CondPageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)
from reportlab.platypus import (
    Image as RLImage,
)

from backend.app.db.models import Analysis
from backend.app.services.output_files import resolve_output_file

_PAGE_MARGIN = 2 * cm
_CONTENT_WIDTH = A4[0] - 2 * _PAGE_MARGIN

_CLASS_COLORS = {
    "Vegetação Nativa": "#1a5276",
    "Pastagem": "#0E6B3D",
    "Pastagem / Veg. Herbácea": "#0E6B3D",
    "Agricultura": "#2ecc71",
    "Solo Exposto": "#f39c12",
    "Área Construída": "#e74c3c",
    "Água": "#2e86de",
}
_SATELLITE_LABELS = {
    "sentinel2": "Sentinel-2",
    "landsat8": "Landsat 8",
}
_CLASSIFIER_LABELS = {
    "auto": "Automático",
    "ensemble": "Ensemble",
    "random_forest": "Random Forest",
    "svm": "SVM",
    "unet_cnn": "U-Net",
    "brazil_rf": "Random Forest (Brasil)",
    "brazil_svm": "SVM (Brasil)",
    "brazil_unet": "U-Net (Brasil)",
    "global_rf": "Random Forest (Global)",
    "global_svm": "SVM (Global)",
    "sp_rf": "Random Forest (SP)",
    "sp_svm": "SVM (SP)",
    "sp_ensemble": "Ensemble regional SP",
}

_BASE_STYLES = getSampleStyleSheet()
_TITLE = ParagraphStyle(
    "GeoRuralTitle",
    parent=_BASE_STYLES["Title"],
    fontName="Helvetica-Bold",
    fontSize=20,
    leading=24,
    textColor=colors.HexColor("#1a5276"),
    alignment=0,
    spaceAfter=2,
)
_SUBTITLE = ParagraphStyle(
    "GeoRuralSubtitle",
    parent=_BASE_STYLES["Normal"],
    fontName="Helvetica-Bold",
    fontSize=13,
    leading=16,
    textColor=colors.HexColor("#243b53"),
    spaceAfter=2,
)
_SECTION = ParagraphStyle(
    "GeoRuralSection",
    parent=_BASE_STYLES["Heading2"],
    fontName="Helvetica-Bold",
    fontSize=12,
    leading=15,
    textColor=colors.HexColor("#1a5276"),
    spaceBefore=4,
    spaceAfter=5,
)
_BODY = ParagraphStyle(
    "GeoRuralBody",
    parent=_BASE_STYLES["Normal"],
    fontName="Helvetica",
    fontSize=9,
    leading=12,
    textColor=colors.HexColor("#243b53"),
)
_SMALL = ParagraphStyle(
    "GeoRuralSmall",
    parent=_BODY,
    fontSize=8,
    leading=10.5,
    textColor=colors.HexColor("#52667a"),
)
_CAPTION = ParagraphStyle(
    "GeoRuralCaption",
    parent=_SMALL,
    alignment=TA_CENTER,
    fontSize=7.5,
)

_GRID = colors.HexColor("#c9d3dc")
_HEADER_BG = colors.HexColor("#e8eef3")
_ALT_BG = colors.HexColor("#f7f9fb")


def _fmt_number(value: Any, decimals: int = 2) -> str:
    if value is None:
        return "—"
    try:
        number = float(value)
    except (TypeError, ValueError):
        return "—"
    text = f"{number:,.{decimals}f}"
    return text.replace(",", "X").replace(".", ",").replace("X", ".")


def _fmt_percent(value: Any) -> str:
    return f"{_fmt_number(value, 2)}%"


def _fmt_date(value: Any) -> str:
    if not value:
        return "—"
    try:
        parsed = datetime.strptime(str(value), "%Y-%m-%d").replace(
            tzinfo=UTC
        )
    except ValueError:
        return escape(str(value))
    return parsed.strftime("%d/%m/%Y")


def _fmt_datetime(value: datetime | None) -> str:
    if value is None:
        return "—"
    if value.tzinfo is None:
        value = value.replace(tzinfo=UTC)
    else:
        value = value.astimezone(UTC)
    return value.strftime("%d/%m/%Y %H:%M UTC")


def _esc(value: Any) -> str:
    if value is None:
        return "—"
    return escape(str(value))


def _satellite_label(value: Any) -> str:
    if not value:
        return "—"
    key = str(value).lower()
    return _SATELLITE_LABELS.get(key, str(value).upper())


def _classifier_label(value: Any) -> str:
    if not value:
        return "—"
    key = str(value)
    return _CLASSIFIER_LABELS.get(key, key.replace("_", " ").title())


def _table(
    rows: list[list[Any]],
    widths: list[float],
    *,
    align_right: bool = True,
    zebra: bool = True,
) -> Table:
    table = Table(rows, colWidths=widths, hAlign="LEFT")
    style = [
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 8.2),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#1a5276")),
        ("BACKGROUND", (0, 0), (-1, 0), _HEADER_BG),
        ("GRID", (0, 0), (-1, -1), 0.25, _GRID),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
    ]
    if align_right:
        style.append(("ALIGN", (1, 0), (-1, -1), "RIGHT"))
    if zebra and len(rows) > 2:
        style.append(
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, _ALT_BG])
        )
    table.setStyle(TableStyle(style))
    return table


def _metadata_table(analysis: Analysis, result: dict[str, Any]) -> Table:
    """Resumo enxuto, alinhado ao que aparece na página de resultados."""
    coverage = result.get("coverage") or analysis.coverage
    coverage_label = {"brazil": "Brasil", "global": "Global"}.get(
        coverage or "", "—"
    )
    label_source = result.get("label_source") or analysis.label_source or "—"
    satellite = _satellite_label(
        result.get("satellite") or analysis.satellite
    )
    classifier = _classifier_label(
        result.get("classifier") or analysis.classifier
    )
    models = result.get("models_used") or analysis.models_used or []
    models_text = (
        " + ".join(_classifier_label(name) for name in models)
        if models
        else "—"
    )
    num_images = result.get("num_images")
    if num_images is None:
        num_images = analysis.num_images

    rows = [
        ["Satélite", _esc(satellite)],
        ["Classificador", _esc(classifier)],
        ["Cobertura", _esc(coverage_label)],
        ["Fonte dos rótulos", _esc(label_source)],
        [
            "Período",
            (
                f"{_fmt_date(result.get('start_date') or analysis.start_date)}"
                f" a {_fmt_date(result.get('end_date') or analysis.end_date)}"
            ),
        ],
        ["Imagens no período", _esc(num_images)],
        ["Modelos", _esc(models_text)],
    ]

    table = Table(
        [
            [Paragraph(f"<b>{label}</b>", _SMALL), Paragraph(value, _BODY)]
            for label, value in rows
        ],
        colWidths=[3.6 * cm, _CONTENT_WIDTH - 3.6 * cm],
    )
    table.setStyle(
        TableStyle(
            [
                ("GRID", (0, 0), (-1, -1), 0.25, _GRID),
                ("BACKGROUND", (0, 0), (0, -1), _HEADER_BG),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
                ("RIGHTPADDING", (0, 0), (-1, -1), 5),
            ]
        )
    )
    return table


def _measurements_table(result: dict[str, Any]) -> Table | None:
    measurements = result.get("measurements") or {}
    if not measurements:
        return None
    items = [
        ("Área total", f"{_fmt_number(measurements.get('total_area_ha'))} ha"),
        ("Perímetro", f"{_fmt_number(measurements.get('perimeter_m'), 1)} m"),
        ("Pixels", _fmt_number(measurements.get("total_pixels"), 0)),
    ]
    cells = [
        Paragraph(f"<b>{label}</b><br/>{value}", _BODY)
        for label, value in items
    ]
    table = Table([cells], colWidths=[_CONTENT_WIDTH / 3] * 3)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), _ALT_BG),
                ("BOX", (0, 0), (-1, -1), 0.25, _GRID),
                ("INNERGRID", (0, 0), (-1, -1), 0.25, _GRID),
                ("ALIGN", (0, 0), (-1, -1), "CENTER"),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 7),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ]
        )
    )
    return table


def _class_items(result: dict[str, Any]) -> list[dict[str, Any]]:
    class_areas = result.get("class_areas") or []
    if class_areas:
        return class_areas
    return [
        {
            "class_name": item.get("class_name"),
            "area_ha": None,
            "percent": item.get("percent"),
        }
        for item in result.get("stats") or []
    ]


def _class_table(items: list[dict[str, Any]]) -> Table:
    rows: list[list[Any]] = [["Classe", "Área (ha)", "Proporção"]]
    for item in items:
        color = _CLASS_COLORS.get(item.get("class_name"), "#888888")
        rows.append(
            [
                Paragraph(
                    f'<font color="{color}">•</font> '
                    f"{_esc(item.get('class_name'))}",
                    _BODY,
                ),
                _fmt_number(item.get("area_ha")),
                _fmt_percent(item.get("percent")),
            ]
        )
    return _table(rows, [9.6 * cm, 3.8 * cm, 3.6 * cm])


def _bar_chart(items: list[dict[str, Any]]) -> Drawing | None:
    active = [item for item in items if (item.get("percent") or 0) > 0]
    if not active:
        return None

    height = max(4.2 * cm, 0.75 * cm * len(active) + 1.1 * cm)
    drawing = Drawing(_CONTENT_WIDTH, height)
    chart = HorizontalBarChart()
    chart.x = 4.3 * cm
    chart.y = 0.45 * cm
    chart.width = _CONTENT_WIDTH - chart.x - 0.4 * cm
    chart.height = height - 0.9 * cm
    chart.data = [[float(item.get("percent") or 0) for item in active]]
    chart.categoryAxis.categoryNames = [
        str(item.get("class_name")) for item in active
    ]
    chart.categoryAxis.labels.fontName = "Helvetica"
    chart.categoryAxis.labels.fontSize = 7.5
    chart.valueAxis.valueMin = 0
    chart.valueAxis.valueMax = 100
    chart.valueAxis.valueStep = 20
    chart.valueAxis.labels.fontName = "Helvetica"
    chart.valueAxis.labels.fontSize = 7
    chart.valueAxis.labelTextFormat = "%d%%"
    chart.bars[0].strokeColor = colors.white
    for index, item in enumerate(active):
        color = _CLASS_COLORS.get(item.get("class_name"), "#888888")
        chart.bars[(0, index)].fillColor = colors.HexColor(color)
    drawing.add(chart)
    return drawing


def _load_image(
    job_id: str,
    filename: str,
    *,
    max_width: float,
    max_height: float,
) -> RLImage | None:
    path = resolve_output_file(job_id, filename)
    if path is None:
        return None
    try:
        with PILImage.open(path) as image:
            width_px, height_px = image.size
    except OSError:
        return None
    if width_px <= 0 or height_px <= 0:
        return None

    scale = min(max_width / width_px, max_height / height_px)
    return RLImage(
        str(path), width=width_px * scale, height=height_px * scale
    )


def _classification_image(job_id: str) -> list[Any]:
    """Mapa de classificação pixel a pixel."""
    image = _load_image(
        job_id,
        "classification.png",
        max_width=_CONTENT_WIDTH,
        max_height=12 * cm,
    )
    if image is None:
        return []
    return [image, Paragraph("Classificação", _CAPTION)]


def _on_page(canvas, doc) -> None:
    canvas.saveState()
    canvas.setStrokeColor(colors.HexColor("#d5dde5"))
    canvas.setLineWidth(0.5)
    canvas.line(
        _PAGE_MARGIN,
        1.55 * cm,
        A4[0] - _PAGE_MARGIN,
        1.55 * cm,
    )
    canvas.setFillColor(colors.HexColor("#6b7c8c"))
    canvas.setFont("Helvetica", 7.5)
    canvas.drawString(
        _PAGE_MARGIN,
        1.15 * cm,
        "GeoRural — Relatório de Classificação",
    )
    canvas.drawRightString(
        A4[0] - _PAGE_MARGIN,
        1.15 * cm,
        f"Página {doc.page}",
    )
    canvas.restoreState()


def build_analysis_report(
    analysis: Analysis, user_name: str | None = None
) -> bytes:
    """Monta o PDF de uma análise concluída."""
    result = analysis.result or {}
    job_id = str(analysis.id)
    area_name = analysis.area.name if analysis.area else None
    title = analysis.name or area_name or f"Análise {job_id}"

    story: list[Any] = [
        Paragraph("Relatório de Classificação", _TITLE),
        Paragraph(_esc(title), _SUBTITLE),
        Paragraph(
            f"<b>Gerado em:</b> {_fmt_datetime(datetime.now(UTC))} "
            f"&nbsp;&nbsp; <b>Usuário:</b> {_esc(user_name)}",
            _SMALL,
        ),
        Spacer(1, 10),
        Paragraph("Resumo", _SECTION),
        _metadata_table(analysis, result),
    ]

    measurements = _measurements_table(result)
    if measurements is not None:
        story.extend([Spacer(1, 6), measurements])

    classification_map = _classification_image(job_id)
    if classification_map:
        story.extend(
            [
                CondPageBreak(7 * cm),
                Paragraph("Mapa de Classificação", _SECTION),
                *classification_map,
            ]
        )
    else:
        story.append(
            Paragraph(
                "Mapa de classificação indisponível para esta análise.",
                _SMALL,
            )
        )

    items = _class_items(result)
    if items:
        story.extend(
            [
                CondPageBreak(7 * cm),
                Paragraph("Distribuição das Classes", _SECTION),
            ]
        )
        chart = _bar_chart(items)
        if chart is not None:
            story.extend([chart, Spacer(1, 4)])
        story.append(_class_table(items))

    ociosas = [
        item
        for item in items
        if item.get("class_name") in {"Solo Exposto", "Pastagem"}
    ]
    if ociosas:
        story.extend(
            [
                CondPageBreak(6 * cm),
                Paragraph("Áreas Ociosas", _SECTION),
                Paragraph(
                    "Classes com potencial para arrendamento ou recuperação: "
                    "solo exposto e pastagem.",
                    _BODY,
                ),
                Spacer(1, 4),
                _class_table(ociosas),
            ]
        )

    story.extend(
        [
            CondPageBreak(5 * cm),
            Paragraph("Observações", _SECTION),
            Paragraph(
                "Os resultados são apoio à decisão e não substituem vistoria "
                "de campo.",
                _BODY,
            ),
            Spacer(1, 3),
            Paragraph(
                "Relatório gerado automaticamente pelo GeoRural.",
                _SMALL,
            ),
        ]
    )

    buffer = io.BytesIO()
    document = SimpleDocTemplate(
        buffer,
        pagesize=A4,
        leftMargin=_PAGE_MARGIN,
        rightMargin=_PAGE_MARGIN,
        topMargin=1.7 * cm,
        bottomMargin=2.0 * cm,
        title="Relatório GeoRural",
        author="GeoRural",
        subject="Classificação de uso e cobertura do solo",
    )
    document.build(story, onFirstPage=_on_page, onLaterPages=_on_page)
    return buffer.getvalue()
