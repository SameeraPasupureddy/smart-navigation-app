import React, { useEffect, useState } from 'react';
import MapComponent from './components/MapComponent';
import './App.css';

export default function App() {
  const [vehicles, setVehicles] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [gpsStatus, setGpsStatus] = useState({ accuracy: null, speed: null, heading: null });

  // Firebase setup
  useEffect(() => {
    const firebaseConfig = {
      // Replace with your Firebase config
      apiKey: process.env.REACT_APP_FIREBASE_API_KEY,
      authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
      databaseURL: process.env.REACT_APP_FIREBASE_DATABASE_URL,
      projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID,
    };

    // Initialize Firebase
    if (!firebase.apps.length) {
      firebase.initializeApp(firebaseConfig);
    }

    const db = firebase.database();
    const userId = 'u_' + Math.random().toString(36).substr(2, 9);

    // Listen for nearby vehicles
    const vehiclesRef = db.ref('users');
    vehiclesRef.on('value', (snapshot) => {
      const data = snapshot.val() || {};
      const vehicleList = Object.entries(data)
        .map(([id, v]) => ({
          userId: id,
          lat: v.lat,
          lng: v.lng,
          speed: v.speed,
          heading: v.heading,
          timestamp: v.timestamp,
          isCurrentUser: id === userId
        }))
        .filter(v => !v.isCurrentUser || v);

      setVehicles(vehicleList);
      checkForAlerts(vehicleList);
    });

    // Simulate real GPS updates (replace with actual geolocation API)
    const gpsInterval = setInterval(() => {
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            setGpsStatus({
              accuracy: pos.coords.accuracy,
              speed: pos.coords.speed || 0,
              heading: pos.coords.heading
            });

            // Push our position to Firebase
            db.ref(`users/${userId}`).set({
              lat: pos.coords.latitude,
              lng: pos.coords.longitude,
              speed: pos.coords.speed || 0,
              heading: pos.coords.heading || 0,
              timestamp: Date.now()
            });
          },
          (err) => console.error('GPS error:', err),
          { enableHighAccuracy: true, maximumAge: 0, timeout: 5000 }
        );
      }
    }, 2500);

    return () => {
      clearInterval(gpsInterval);
      vehiclesRef.off();
    };
  }, []);

  const checkForAlerts = (vehicles) => {
    const currentUser = vehicles.find(v => v.isCurrentUser);
    if (!currentUser) return;

    const newAlerts = [];
    const userLocation = { lat: currentUser.lat, lng: currentUser.lng };

    vehicles.forEach(vehicle => {
      const distance = calculateDistance(userLocation, { lat: vehicle.lat, lng: vehicle.lng });
      if (distance < 500 && vehicle.speed > 60) {
        const riskScore = calculateRiskScore(vehicle.speed, distance);
        if (riskScore > 25) {
          newAlerts.push({
            vehicleId: vehicle.userId,
            speed: vehicle.speed,
            bearing: calculateBearing(vehicle, currentUser),
            distance: Math.round(distance),
            timeToCollision: Math.round(distance / (vehicle.speed - (currentUser.speed || 0))),
            riskScore,
            timestamp: vehicle.timestamp
          });
        }
      }
    });

    setAlerts(newAlerts.sort((a, b) => b.riskScore - a.riskScore));
  };

  const calculateDistance = (pos1, pos2) => {
    const R = 6371e3;
    const φ1 = pos1.lat * Math.PI/180;
    const φ2 = pos2.lat * Math.PI/180;
    const Δφ = (pos2.lat-pos1.lat) * Math.PI/180;
    const Δλ = (pos2.lng-pos1.lng) * Math.PI/180;
    const a = Math.sin(Δφ/2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ/2) ** 2;
    return 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)) * R;
  };

  const calculateBearing = (target, observer) => {
    const y = Math.sin((target.lng - observer.lng) * Math.PI/180) * Math.cos(target.lat * Math.PI/180);
    const x = Math.cos(observer.lat * Math.PI/180)*Math.sin(target.lat * Math.PI/180) - Math.sin(observer.lat * Math.PI/180)*Math.cos(target.lat * Math.PI/180)*Math.cos((target.lng - observer.lng) * Math.PI/180);
    const θ = Math.atan2(y, x);
    return (θ * 180/Math.PI + 360) % 360;
  };

  const calculateRiskScore = (speed, distance) => {
    return (speed > 120) ? 100 : Math.min(100, (speed / 60) * 10 + (1 - distance/500) * 20);
  };

  return (
    <div className="app-container">
      <MapComponent vehicles={vehicles} />

      {/* GPS Status Indicator */}
      <div className="gps-indicator">
        <span className={`accuracy-badge ${gpsStatus.accuracy ? (gpsStatus.accuracy < 20 ? 'good' : 'bad') : 'searching'}`}>
          {gpsStatus.accuracy ? `±${Math.round(gpsStatus.accuracy)}m` : 'Acquiring GPS...'}
        </span>
      </div>

      {/* Alert Panel */}
      {alerts.length > 0 && (
        <div className="alert-panel">
          <h3>Danger Alerts ({alerts.length})</h3>
          {alerts.map((alert, idx) => (
            <div key={idx} className="alert-item">
              <span className="risk-badge high">Risk: {Math.round(alert.riskScore)}</span>
              <p>Vehicle at {alert.bearing}° bearing, {alert.distance}m away</p>
              <p>Speed: {alert.speed} km/h • Time to impact: {alert.timeToCollision}s</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}