"""Pydantic schemas for classification API."""

from datetime import UTC, date, datetime
from typing import Literal

from pydantic import (
    BaseModel,
    Field,
    field_validator,
    model_validator,
)


class PolygonGeometry(BaseModel):
    """GeoJSON Polygon geometry."""

    type: Literal["Polygon"] = "Polygon"
    coordinates: list[list[list[float]]]  # [[[lon, lat], ...]]


def _validate_period(start_date: date, end_date: date) -> None:
    """Regras de período compartilhadas entre classificação e consulta."""
    if start_date > end_date:
        raise ValueError(
            "A data inicial não pode ser posterior à data final."
        )
    if end_date > datetime.now(UTC).date():
        raise ValueError("A data final não pode estar no futuro.")


class ClassifyRequest(BaseModel):
    """Request to classify an area."""

    polygon: PolygonGeometry
    satellite: Literal["sentinel2", "landsat8"]
    classifier: Literal[
        "auto",
        "ensemble",
        "random_forest",
        "svm",
        "unet_cnn",
        "brazil_rf",
        "brazil_svm",
        "brazil_unet",
        "global_rf",
        "global_svm",
        "sp_rf",
        "sp_svm",
        "sp_ensemble",
    ] = "auto"
    start_date: date
    end_date: date
    max_cloud: int = Field(default=80, ge=0, le=100)
    include_topography: bool = False
    include_crop: bool = False
    postprocess: bool = True
    area_id: int | None = None
    name: str | None = Field(default=None, max_length=160)

    @field_validator("name")
    @classmethod
    def _normalize_name(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        return stripped or None

    @model_validator(mode="after")
    def _validate_dates(self) -> "ClassifyRequest":
        _validate_period(self.start_date, self.end_date)
        return self

    @model_validator(mode="after")
    def _validate_classifier_satellite(self) -> "ClassifyRequest":
        sentinel_only = {"unet_cnn", "brazil_unet", "sp_ensemble"}
        if self.satellite != "sentinel2" and self.classifier in sentinel_only:
            raise ValueError(
                "Este classificador está disponível apenas para Sentinel-2."
            )
        return self


class ImageAvailabilityRequest(BaseModel):
    """Consulta a quantidade de imagens disponíveis para um período."""

    polygon: PolygonGeometry
    satellite: Literal["sentinel2", "landsat8"]
    start_date: date
    end_date: date
    max_cloud: int = Field(default=80, ge=0, le=100)

    @model_validator(mode="after")
    def _validate_dates(self) -> "ImageAvailabilityRequest":
        _validate_period(self.start_date, self.end_date)
        return self


class ImageAvailabilityResponse(BaseModel):
    """Quantidade de cenas válidas no período consultado."""

    num_images: int
    satellite: str
    start_date: str
    end_date: str
    max_cloud: int


class ClassStats(BaseModel):
    """Statistics for a single class."""

    class_name: str
    pixels: int
    percent: float


class MeasurementStats(BaseModel):
    """Área/perímetro reais da área analisada."""

    total_area_ha: float
    perimeter_m: float
    total_pixels: int
    parcels: int


class ClassArea(BaseModel):
    """Área real (ha) de uma classe/talhões."""

    class_name: str
    area_ha: float
    pixels: int
    percent: float
    parcels: int


class SlopeClassArea(BaseModel):
    """Área por classe de declividade."""

    class_name: str
    area_ha: float
    percent: float


class TopographyStats(BaseModel):
    """Análise topográfica do terreno."""

    dem_source: str | None = None
    dem_resolution_m: int | None = None
    elevation_min: float | None = None
    elevation_max: float | None = None
    elevation_mean: float | None = None
    relief_m: float | None = None
    slope_min: float | None = None
    slope_mean: float | None = None
    slope_max: float | None = None
    dominant_class: str | None = None
    classes: list[SlopeClassArea] = []


class LayerLegendItem(BaseModel):
    """Item de legenda de uma camada."""

    label: str
    color: str


class LayerInfo(BaseModel):
    """Camada geoespacial para sobreposição no mapa."""

    name: str
    label: str
    image_url: str
    legend: list[LayerLegendItem] = []


class ClassificationResult(BaseModel):
    """Successful classification result."""

    job_id: str
    status: Literal["completed"] = "completed"
    satellite: str
    classifier: str
    coverage: Literal["brazil", "global"] = "brazil"
    label_source: str | None = None
    models_used: list[str] = []
    weights: dict[str, float] = {}
    confidence_mean: float | None = None
    start_date: str
    end_date: str
    num_images: int
    stats: list[ClassStats]
    measurements: MeasurementStats | None = None
    class_areas: list[ClassArea] = []
    topography: TopographyStats | None = None
    crop_stats: list[ClassArea] | None = None
    postprocessed: bool = False
    layers: list[LayerInfo] = []
    classification_image_url: str
    rgb_image_url: str | None = None
    overlay_image_url: str | None = None
    bounds: list[list[float]] | None = None


class ClassificationError(BaseModel):
    """Failed classification result."""

    job_id: str
    status: Literal["failed"] = "failed"
    error: str


class ClassificationPending(BaseModel):
    """Pending classification result."""

    job_id: str
    status: Literal["pending", "processing"] = "pending"


ClassifyResponse = ClassificationResult | ClassificationError | ClassificationPending


class ModelsStatusResponse(BaseModel):
    """Model availability status."""

    brazil_rf: bool = False
    brazil_svm: bool = False
    brazil_unet: bool = False
    global_rf: bool = False
    global_svm: bool = False
    sp_rf: bool = False
    sp_svm: bool = False
    crop: bool = False


class CoverageRequest(BaseModel):
    """Polígono para consulta de cobertura."""

    polygon: PolygonGeometry


class CoverageResponse(BaseModel):
    """Cobertura (Brasil/global) de um polígono."""

    coverage: Literal["brazil", "global"]
    label_source: str


class HealthResponse(BaseModel):
    """Health check response."""

    status: Literal["healthy", "degraded"] = "healthy"
    gee_initialized: bool
    rss_mb: float | None = None
    peak_rss_mb: float | None = None
    system_available_mb: float | None = None


class LivenessResponse(BaseModel):
    """Resposta do check de liveness (não depende do GEE)."""

    status: Literal["ok"] = "ok"
    rss_mb: float
    peak_rss_mb: float | None = None
    system_available_mb: float
