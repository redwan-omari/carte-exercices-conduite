import { useEffect, useMemo } from 'react'
import L from 'leaflet'
import { Circle, CircleMarker, MapContainer, Marker, Popup, TileLayer, useMap, useMapEvents } from 'react-leaflet'
import { competenceOf, getCategory } from '../lib/categories'
import { getBasemap, type BasemapId } from '../lib/basemaps'
import { DEFAULT_CENTER, DEFAULT_ZOOM, TRAINING_CENTER } from '../lib/geo'
import DirectionsButton from './DirectionsButton'
import DrawLayer from './DrawLayer'
import type { Stroke } from '../hooks/useDrawings'
import type { GeoPos, LatLng, Spot } from '../lib/types'

const iconCache = new Map<string, L.DivIcon>()

function spotIcon(category: string, selected: boolean): L.DivIcon {
  const key = `${category}|${selected}`
  let icon = iconCache.get(key)
  if (!icon) {
    const c = getCategory(category)
    // Compétence C1–C4 : contour épais de sa couleur. Sinon : contour blanc comme avant.
    const comp = competenceOf(c)
    icon = L.divIcon({
      className: 'pin-wrap',
      html: `<div class="pin${comp ? ' comp' : ''}${selected ? ' sel' : ''}" style="--c:${c.color}"><span>${c.emoji}</span></div>`,
      iconSize: [38, 46],
      iconAnchor: [19, 44],
    })
    iconCache.set(key, icon)
  }
  return icon
}

const draftIcon = L.divIcon({
  className: 'pin-wrap',
  html: '<div class="pin draft"><span>＋</span></div><div class="pin-label">Nouveau lieu</div>',
  iconSize: [38, 46],
  iconAnchor: [19, 44],
})

/** Repère fixe du centre de formation (toujours affiché, non modifiable). */
const centerIcon = L.divIcon({
  className: 'pin-wrap',
  html: '<div class="pin home"><span>🏫</span></div><div class="pin-label home">Centre de formation</div>',
  iconSize: [44, 52],
  iconAnchor: [22, 50],
  popupAnchor: [0, -46],
})

/** Recalcule la taille de la carte quand un panneau s'ouvre / se ferme. */
function AutoResize() {
  const map = useMap()
  useEffect(() => {
    const ro = new ResizeObserver(() => map.invalidateSize({ pan: false }))
    ro.observe(map.getContainer())
    return () => ro.disconnect()
  }, [map])
  return null
}

function ClickHandler({ onClick }: { onClick?: (p: LatLng) => void }) {
  useMapEvents({
    click(e) {
      onClick?.({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return null
}

interface Props {
  spots: Spot[]
  selectedId: string | null
  onSelect: (id: string) => void
  userPos: GeoPos | null
  showCenter: boolean
  basemap: BasemapId
  draftPos: LatLng | null
  onDraftMove: (p: LatLng) => void
  onMapClick?: (p: LatLng) => void
  onReady: (map: L.Map) => void
  drawing: boolean
  strokes: Stroke[]
  drawColor: string
  onStroke: (points: [number, number][]) => void
}

export default function MapView({
  spots,
  selectedId,
  onSelect,
  userPos,
  showCenter,
  basemap,
  draftPos,
  onDraftMove,
  onMapClick,
  onReady,
  drawing,
  strokes,
  drawColor,
  onStroke,
}: Props) {
  const tiles = getBasemap(basemap)
  const draftHandlers = useMemo(
    () => ({
      dragend(e: L.LeafletEvent) {
        const ll = (e.target as L.Marker).getLatLng()
        onDraftMove({ lat: ll.lat, lng: ll.lng })
      },
    }),
    [onDraftMove],
  )

  return (
    <MapContainer
      center={[DEFAULT_CENTER.lat, DEFAULT_CENTER.lng]}
      zoom={DEFAULT_ZOOM}
      zoomControl={false}
      className="map"
      ref={(m) => {
        if (m) onReady(m)
      }}
    >
      <TileLayer
        key={tiles.id}
        url={tiles.url}
        attribution={tiles.attribution}
        maxNativeZoom={tiles.maxNativeZoom}
        maxZoom={20}
      />
      <AutoResize />
      <ClickHandler onClick={onMapClick} />
      <DrawLayer active={drawing} strokes={strokes} color={drawColor} onStroke={onStroke} />

      {showCenter && (
      <Marker position={[TRAINING_CENTER.lat, TRAINING_CENTER.lng]} icon={centerIcon} zIndexOffset={-100} title={TRAINING_CENTER.name}>
        <Popup>
          <div className="center-popup">
            <strong>{TRAINING_CENTER.name}</strong>
            <span>{TRAINING_CENTER.address}</span>
            <DirectionsButton to={TRAINING_CENTER} name={TRAINING_CENTER.name} className="link" />
          </div>
        </Popup>
      </Marker>
      )}

      {spots.map((s) => (
        <Marker
          key={s.id}
          position={[s.lat, s.lng]}
          icon={spotIcon(s.category, s.id === selectedId)}
          zIndexOffset={s.id === selectedId ? 500 : 0}
          eventHandlers={{ click: () => onSelect(s.id) }}
          title={s.title}
        />
      ))}

      {userPos && (
        <>
          {userPos.accuracy > 8 && (
            <Circle
              center={[userPos.lat, userPos.lng]}
              radius={userPos.accuracy}
              pathOptions={{ color: '#2563eb', weight: 1, fillOpacity: 0.12 }}
              interactive={false}
            />
          )}
          <CircleMarker
            center={[userPos.lat, userPos.lng]}
            radius={8}
            pathOptions={{ color: '#fff', weight: 3, fillColor: '#2563eb', fillOpacity: 1 }}
            interactive={false}
          />
        </>
      )}

      {draftPos && (
        <Marker position={[draftPos.lat, draftPos.lng]} icon={draftIcon} draggable zIndexOffset={1000} eventHandlers={draftHandlers} />
      )}
    </MapContainer>
  )
}
