import React, { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';

const MAPBOX_TOKEN = 'pk.eyJ1Ijoic2F2ZWhhLXNtYXJ0bmF2aCIsImEiOiJjbWMyZzZ0aDAwMjFnMnFyaW81aTNjNXE5In0.example-token';

mapboxgl.accessToken = MAPBOX_TOKEN;

export default function MapComponent({ onMapLoad }) {
  const mapContainer = useRef(null);
  const map = useRef(null);
  const [currentLocation, setCurrentLocation] = useState(null);

  useEffect(() => {
    if (!mapContainer.current) return;

    map.current = new mapboxgl.Map({
      container: mapContainer.current,
      style: 'mapbox://styles/mapbox/streets-v11',
      center: [-74.006, 40.7128],
      zoom: 12,
      pitch: 0,
      bearing: 0
    });

    map.current.addControl(new mapboxgl.NavigationControl(), 'top-right');
    map.current.addControl(new mapboxgl.GeolocateControl({
      positionOptions: { enableHighAccuracy: true },
      trackUserLocation: true,
      showUserHeading: true
    }), 'top-right');

    map.current.on('load', () => {
      if (onMapLoad) onMapLoad(map.current);
    });

    return () => map.current?.remove();
  }, [onMapLoad]);

  // Add vehicle markers layer
  const addVehicleLayer = (vehicles) => {
    if (!map.current) return;

    if (map.current.getLayer('vehicles')) {
      map.current.removeLayer('vehicles');
      map.current.removeSource('vehicles');
    }

    map.current.addSource('vehicles', {
      type: 'geojson',
      data: {
        type: 'FeatureCollection',
        features: vehicles.map(v => ({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [v.lng, v.lat] },
          properties: {
            speed: v.speed,
            heading: v.heading,
            userId: v.userId,
            isCurrentUser: v.isCurrentUser
          }
        }))
      }
    });

    map.current.addLayer({
      id: 'vehicles',
      type: 'circle',
      source: 'vehicles',
      paint: {
        'circle-radius': 12,
        'circle-color': [
          'interpolate', ['linear'], ['get', 'speed'],
          0, '#4CAF50',
          60, '#FFEB3B',
          100, '#FF9800',
          140, '#F44336'
        ],
        'circle-stroke-width': 2,
        'circle-stroke-color': '#fff'
      }
    });

    // Add speed labels
    map.current.addLayer({
      id: 'vehicle-speeds',
      type: 'symbol',
      source: 'vehicles',
      layout: {
        'text-field': ['concat', ['to-string', ['get', 'speed']], ' km/h'],
        'text-size': 10,
        'text-offset': [0, 1.5],
        'text-anchor': 'top'
      },
      paint: {
        'text-color': '#fff',
        'text-halo-color': '#000',
        'text-halo-width': 1
      }
    });
  };

  // Add route layer
  const addRoute = (coordinates, color = '#1a73e8') => {
    if (!map.current) return;

    if (map.current.getLayer('route')) map.current.removeLayer('route');
    if (map.current.getSource('route')) map.current.removeSource('route');

    map.current.addSource('route', {
      type: 'geojson',
      data: {
        type: 'Feature',
        geometry: { type: 'LineString', coordinates },
        properties: {}
      }
    });

    map.current.addLayer({
      id: 'route',
      type: 'line',
      source: 'route',
      paint: {
        'line-color': color,
        'line-width': 6,
        'line-opacity': 0.8
      }
    });
  };

  return (
    <div ref={mapContainer} style={{ width: '100%', height: '100vh' }} />
  );
}