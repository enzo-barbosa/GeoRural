import { useCallback, useEffect, useRef } from 'react'
import {
  MapContainer,
  TileLayer,
  LayersControl,
  useMap,
  useMapEvents,
} from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import '@geoman-io/leaflet-geoman-free/dist/leaflet-geoman.css'
import L from 'leaflet'
import '@geoman-io/leaflet-geoman-free'

// World bounds to prevent infinite zoom out and white space
const WORLD_BOUNDS = [[-90, -180], [90, 180]] as [number, number][]

type SelectionLayer = L.Polygon | L.Circle

interface MapViewProps {
  onDraw: (coordinates: number[][][]) => void
  onRemove: () => void
  initialPolygon?: number[][][] | null
  disabled?: boolean
  focus?: MapFocus | null
}

export interface MapFocus {
  lat: number
  lon: number
  zoom?: number
  /** [south, north, west, east], como no Nominatim */
  bbox?: [number, number, number, number] | null
  /** Muda a cada busca para forçar o reposicionamento. */
  id?: number
}

function MapController({ focus }: { focus?: MapFocus | null }) {
  const map = useMap()

  useEffect(() => {
    if (!focus) return
    if (focus.bbox && focus.bbox.length === 4) {
      const [south, north, west, east] = focus.bbox
      map.fitBounds(
        [
          [south, west],
          [north, east],
        ],
        { padding: [24, 24], maxZoom: 16 }
      )
    } else {
      map.flyTo([focus.lat, focus.lon], focus.zoom ?? 14, { duration: 1.2 })
    }
  }, [map, focus])

  return null
}

function circleToCoordinates(circle: L.Circle, points = 64): number[][][] {
  const center = circle.getLatLng()
  const radius = circle.getRadius()
  const earthRadius = 6378137
  const ring: number[][] = []

  for (let index = 0; index <= points; index += 1) {
    const bearing = (index * 360) / points
    const angularDistance = radius / earthRadius
    const theta = (bearing * Math.PI) / 180
    const phi1 = (center.lat * Math.PI) / 180
    const lambda1 = (center.lng * Math.PI) / 180

    const phi2 = Math.asin(
      Math.sin(phi1) * Math.cos(angularDistance) +
        Math.cos(phi1) * Math.sin(angularDistance) * Math.cos(theta)
    )
    const lambda2 =
      lambda1 +
      Math.atan2(
        Math.sin(theta) * Math.sin(angularDistance) * Math.cos(phi1),
        Math.cos(angularDistance) - Math.sin(phi1) * Math.sin(phi2)
      )

    ring.push([(lambda2 * 180) / Math.PI, (phi2 * 180) / Math.PI])
  }

  return [ring]
}

function layerToCoordinates(layer: SelectionLayer): number[][][] {
  if (layer instanceof L.Circle) {
    return circleToCoordinates(layer, 64)
  }

  const raw = layer.getLatLngs() as unknown as L.LatLng[] | L.LatLng[][]
  const ring = (Array.isArray(raw[0]) ? raw[0] : raw) as L.LatLng[]
  return [ring.map((latlng) => [latlng.lng, latlng.lat])]
}

function DrawControl({
  onDraw,
  onRemove,
  initialPolygon,
  disabled,
}: MapViewProps) {
  const map = useMapEvents({})

  // Keep the latest callbacks without re-running the effects on every render.
  const onDrawRef = useRef(onDraw)
  const onRemoveRef = useRef(onRemove)
  const selectionRef = useRef<SelectionLayer | null>(null)
  const lastInitialRef = useRef<string | null>(null)

  useEffect(() => {
    onDrawRef.current = onDraw
  }, [onDraw])

  useEffect(() => {
    onRemoveRef.current = onRemove
  }, [onRemove])

  const emitCoordinates = useCallback((layer: SelectionLayer) => {
    onDrawRef.current(layerToCoordinates(layer))
  }, [])

  // Sync a selection received from React state (e.g. when restoring an area).
  useEffect(() => {
    if (!map) return
    const key = initialPolygon ? JSON.stringify(initialPolygon) : null
    if (key === lastInitialRef.current) return
    lastInitialRef.current = key

    if (!initialPolygon) {
      if (selectionRef.current) {
        const layer = selectionRef.current
        selectionRef.current = null
        layer.remove()
      }
      return
    }

    if (selectionRef.current) return

    const ring = initialPolygon[0]
    if (!ring || ring.length < 3) return

    const latlngs: [number, number][] = ring.map(([lng, lat]) => [lat, lng])
    const polygon = L.polygon(latlngs, {
      color: '#0e5a3a',
      weight: 2,
      fillColor: '#0e5a3a',
      fillOpacity: 0.12,
    })
    polygon.addTo(map)
    selectionRef.current = polygon
    map.fitBounds(polygon.getBounds())
  }, [map, initialPolygon])

  // Register Geoman events, tools and single-selection behavior.
  useEffect(() => {
    if (!map) return
    const leafletMap = map as any

    const handleCreate = (event: any) => {
      const layer = event.layer as L.Layer
      if (!(layer instanceof L.Polygon) && !(layer instanceof L.Circle)) {
        return
      }

      const previous = selectionRef.current
      selectionRef.current = null
      if (previous && previous !== layer) {
        previous.remove()
      }

      selectionRef.current = layer as SelectionLayer
      lastInitialRef.current = JSON.stringify(
        layerToCoordinates(layer as SelectionLayer)
      )
      emitCoordinates(layer as SelectionLayer)
      leafletMap.pm.disableDraw()
    }

    const handleRemove = (event: any) => {
      if (event.layer !== selectionRef.current) return
      selectionRef.current = null
      lastInitialRef.current = null
      onRemoveRef.current()
    }

    const handleUpdate = (event: any) => {
      if (event.layer !== selectionRef.current) return
      emitCoordinates(event.layer as SelectionLayer)
    }

    leafletMap.on('pm:create', handleCreate)
    leafletMap.on('pm:remove', handleRemove)
    leafletMap.on('pm:update', handleUpdate)

    leafletMap.pm.setLang('pt_br')
    leafletMap.pm.setGlobalOptions({
      continueDrawing: false,
      pathOptions: {
        color: '#0e5a3a',
        fillColor: '#0e5a3a',
        fillOpacity: 0.12,
        weight: 2,
      },
    })
    leafletMap.pm.addControls({
      position: 'topleft',
      drawMarker: false,
      drawPolyline: false,
      drawCircleMarker: false,
      drawText: false,
      drawPolygon: true,
      drawRectangle: true,
      drawCircle: true,
      editMode: true,
      dragMode: false,
      cutPolygon: false,
      removalMode: true,
      rotateMode: false,
    })

    return () => {
      leafletMap.off('pm:create', handleCreate)
      leafletMap.off('pm:remove', handleRemove)
      leafletMap.off('pm:update', handleUpdate)
      leafletMap.pm.disableDraw()
      leafletMap.pm.removeControls()
    }
  }, [map, emitCoordinates])

  useEffect(() => {
    if (!map) return
    const leafletMap = map as any
    if (disabled) {
      leafletMap.pm.disableDraw()
    }
  }, [map, disabled])

  return null
}

export function MapView({
  onDraw,
  onRemove,
  initialPolygon,
  disabled = false,
  focus = null,
}: MapViewProps) {
  return (
    <div
      className="h-[360px] w-full overflow-hidden rounded-lg border border-gray-200 sm:h-[440px] lg:h-[520px]"
      style={{ zIndex: 0 }}
    >
      <MapContainer
        center={[-14.235, -51.925]}
        zoom={5}
        minZoom={2}
        maxBounds={WORLD_BOUNDS}
        maxBoundsViscosity={1.0}
        worldCopyJump={false}
        style={{ height: '100%', width: '100%' }}
      >
        <LayersControl position="topright">
          <LayersControl.BaseLayer name="Satélite" checked>
            <TileLayer
              attribution='&copy; <a href="https://www.esri.com/">Esri</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
            />
          </LayersControl.BaseLayer>
          <LayersControl.BaseLayer name="Ruas">
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
          </LayersControl.BaseLayer>
          <LayersControl.Overlay name="Rótulos (Híbrido)" checked={false}>
            <TileLayer
              attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://a.basemaps.cartocdn.com/light_only_labels/{z}/{x}/{y}.png"
            />
          </LayersControl.Overlay>
        </LayersControl>

        <DrawControl
          onDraw={onDraw}
          onRemove={onRemove}
          initialPolygon={initialPolygon}
          disabled={disabled}
        />
        <MapController focus={focus} />
      </MapContainer>
    </div>
  )
}
