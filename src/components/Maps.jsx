import L from 'leaflet'
import { useEffect, useRef } from 'react'
import { Helmet } from 'react-helmet-async'
import { Outlet, useLocation, useNavigate, useSearchParams } from 'react-router'

import { searchInBbox } from '../helpers/algolia'
import { generateUrl } from '../helpers/image'

import '@fontsource/hind'
import 'leaflet/dist/leaflet.css'
import './Maps.css'

const MARKER_WIDTH = 60

const parseCoordinate = (value, defaultValue) => {
  const number = parseFloat(value)

  return Number.isFinite(number) ? number : defaultValue
}

const Maps = () => {
  const { state } = useLocation()
  const stateRef = useRef(state)
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    stateRef.current = state
  }, [state])

  useEffect(() => {
    let isActive = true
    let timeoutId

    const map = L.map('map', {
      zoomControl: false,
      maxBounds: [
        [35, -11.6],
        [75, 42],
      ],
    }).setView(
      [
        parseCoordinate(searchParams.get('lat'), 47.5),
        parseCoordinate(searchParams.get('lng'), 2.3522),
      ],
      parseCoordinate(searchParams.get('z'), 6),
    )

    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attributionControl: false,
    }).addTo(map)
    map.attributionControl.remove()
    L.control
      .attribution({ prefix: false })
      .addAttribution(
        '&copy; <a target="_blank" href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      )
      .addTo(map)
    L.control
      .zoom({
        position: 'bottomright',
      })
      .addTo(map)

    let markerGroup = L.layerGroup().addTo(map)

    const fetchEmblems = async () => {
      const bounds = map.getBounds().pad(-0.1)

      const boundCrop = [
        [
          Number(bounds.getNorth().toFixed(3)),
          Number(bounds.getEast().toFixed(3)),
        ],
        [
          Number(bounds.getSouth().toFixed(3)),
          Number(bounds.getWest().toFixed(3)),
        ],
      ]

      const {
        results: [{ hits }],
      } = await searchInBbox(boundCrop)

      if (!isActive) {
        return
      }

      const newMarkerGroup = L.layerGroup(
        hits.map((hit) => {
          const height
            = hit.size?.[1] && hit.size?.[0]
              ? (hit.size[1] / hit.size[0]) * MARKER_WIDTH
              : 66

          return L.marker([hit._geoloc.lat, hit._geoloc.lng], {
            icon: L.icon({
              iconUrl: generateUrl(hit.imageUrl),
              iconSize: [MARKER_WIDTH, height],
              iconAnchor: [MARKER_WIDTH / 2, height / 2],
            }),
            alt: hit.name,
          }).on('click', () =>
            navigate(
              { search: window.location.search },
              { state: { emblem: hit } },
            ),
          )
        }),
      ).addTo(map)
      markerGroup.remove()
      markerGroup = newMarkerGroup
    }

    map.on('movestart', () => clearTimeout(timeoutId))
    map.on('moveend', () => {
      timeoutId = setTimeout(() => {
        const { lat, lng } = map.getCenter()

        setSearchParams(
          { lat: lat.toFixed(3), lng: lng.toFixed(3), z: map.getZoom() },
          { replace: true, state: stateRef.current },
        )
        fetchEmblems()
      }, 500)
    })

    fetchEmblems()

    return () => {
      isActive = false
      map.remove()
      clearTimeout(timeoutId)
    }
  }, []) // eslint-disable-line

  return (
    <div className="maps-container">
      <Helmet>
        <title>Armorial de France - Carte</title>
        <meta property="og:title" content="Armorial de France - Carte" />
        <meta name="twitter:title" content="Armorial de France - Carte" />
        <meta
          name="description"
          content="Explorez une carte interactive affichant les blasons des communes de France. Plongez dans l’histoire et l’héritage héraldique de chaque ville et village."
        />
        <meta
          property="og:description"
          content="Explorez une carte interactive affichant les blasons des communes de France. Plongez dans l’histoire et l’héritage héraldique de chaque ville et village."
        />
        <meta
          name="twitter:description"
          content="Explorez une carte interactive affichant les blasons des communes de France. Plongez dans l’histoire et l’héritage héraldique de chaque ville et village."
        />
        <meta property="og:url" content="https://armorialdefrance.org/maps" />
        <meta
          property="og:image"
          content={`${window.location.origin}/icon-map-og.png`}
        />
        <meta
          name="twitter:image"
          content={`${window.location.origin}/icon-map-twitter.png`}
        />
        <link rel="canonical" href="https://armorialdefrance.org/maps" />
      </Helmet>
      <div id="map"></div>
      <Outlet />
    </div>
  )
}

export default Maps
