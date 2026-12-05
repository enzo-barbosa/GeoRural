import {
  ImageOverlay,
  LayersControl,
  MapContainer,
  Polygon,
  TileLayer,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import type { LayerInfo } from '@/types/api'

interface ResultMapProps {
  bounds: [[number, number], [number, number]]
  layers: LayerInfo[]
  polygon?: number[][] | null
  className?: string
  layerOpacity?: number
  showLayersControl?: boolean
}

export function ResultMap({
  bounds,
  layers,
  polygon = null,
  className = 'h-[520px]',
  layerOpacity = 0.75,
  showLayersControl = true,
}: ResultMapProps) {
  const polygonPositions = polygon?.map(
    ([lng, lat]) => [lat, lng] as [number, number]
  )

  return (
    <div
      className={`w-full overflow-hidden rounded-lg border border-gray-200 ${className}`}
      style={{ zIndex: 0 }}
    >
      <MapContainer
        bounds={bounds}
        boundsOptions={{ padding: [18, 18], maxZoom: 17 }}
        minZoom={2}
        maxZoom={17}
        style={{ height: '100%', width: '100%' }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
          maxNativeZoom={17}
        />
        {!showLayersControl &&
          layers.map((layer) => (
            <ImageOverlay
              key={layer.name}
              url={layer.image_url}
              bounds={bounds}
              opacity={layerOpacity}
            />
          ))}
        {showLayersControl && layers.length > 0 && (
          <LayersControl position="topright">
            {layers.map((layer) => (
              <LayersControl.Overlay
                key={layer.name}
                name={layer.label}
                checked={layer.name === 'classification'}
              >
                <ImageOverlay
                  url={layer.image_url}
                  bounds={bounds}
                  opacity={layerOpacity}
                />
              </LayersControl.Overlay>
            ))}
          </LayersControl>
        )}
        {polygonPositions && polygonPositions.length >= 3 && (
          <Polygon
            positions={polygonPositions}
            pathOptions={{
              color: '#0e5a3a',
              weight: 2,
              fillOpacity: 0,
            }}
          />
        )}
      </MapContainer>
    </div>
  )
}
