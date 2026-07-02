// Main entry point for Smart Navigation App
// Phase 1: Google Maps-like UI Clone

const mapboxgl = require('@mapbox/mapbox-gl');

// Mapbox access token (replace with your token)
mapboxgl.accessToken = 'pk.eyJ1Ijoic2F2ZWhhLXNtYXJ0bmF2aCIsImEiOiJjbWMyZzZ0aDAwMjFnMnFyaW81aTNjNXE5In0.example-token';

// Initialize map with Google Maps-like styling
const map = new mapboxgl.Map({
  container: 'map',
  style: 'mapbox://styles/mapbox/streets-v11', // Default to streets (Google Maps-like)
  center: [-74.006, 40.7128], // Default to NYC
  zoom: 12
});

// Add navigation controls
map.addControl(new mapboxgl.NavigationControl(), 'top-left');

// Add geolocator control
map.addControl(new mapboxgl.GeolocatorControl(), 'top-right');

// TODO: Add search bar component
// TODO: Add vehicle tracking layer
// TODO: Add accident warning system