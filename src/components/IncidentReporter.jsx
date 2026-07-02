import React, { useState } from 'react';
import { getDatabase, ref, push } from 'firebase/database';
import { getAuth } from 'firebase/auth';

export default function IncidentReporter({ gpsStatus, voiceAlertService }) {
  const [isReporting, setIsReporting] = useState(false);
  const [reportType, setReportType] = useState('accident');
  const [showConfirm, setShowConfirm] = useState(false);

  const handleReportClick = (type) => {
    if (!gpsStatus?.isGpsLocked) {
      voiceAlertService?.speak("GPS location required for incident reporting");
      return;
    }

    setReportType(type);
    setShowConfirm(true);
  };

  const confirmReport = async () => {
    setIsReporting(true);
    setShowConfirm(false);

    try {
      const db = getDatabase();
      const auth = getAuth();
      const userId = auth.currentUser?.uid || 'anonymous_' + Math.random().toString(36).substr(2, 9);

      const incidentRef = ref(db, 'incidents');
      await push(incidentRef, {
        type: reportType,
        location: {
          lat: gpsStatus.latitude,
          lng: gpsStatus.longitude
        },
        timestamp: Date.now(),
        userId: userId,
        accuracy: gpsStatus.accuracy,
        reportedAt: new Date().toISOString()
      });

      voiceAlertService?.speak(`${reportType} reported. Thank you for keeping others safe.`);
    } catch (error) {
      console.error('Error reporting incident:', error);
      voiceAlertService?.speak("Failed to report incident. Please try again.");
    } finally {
      setIsReporting(false);
    }
  };

  const types = [
    { id: 'accident', label: 'Accident', color: 'bg-red-500', icon: '🚗💥' },
    { id: 'hazard', label: 'Road Hazard', color: 'bg-orange-500', icon: '⚠️' },
    { id: 'speeding', label: 'Speeding Vehicle', color: 'bg-yellow-500', icon: '🚀' },
    { id: 'debris', label: 'Road Debris', color: 'bg-purple-500', icon: '🧱' }
  ];

  if (!showConfirm) {
    return (
      <div className="fixed bottom-4 right-4 z-40 flex flex-col gap-2">
        {types.map(type => (
          <button
            key={type.id}
            onClick={() => handleReportClick(type.id)}
            disabled={!gpsStatus?.isGpsLocked || isReporting}
            className={`${type.color} hover:opacity-90 text-white px-4 py-2 rounded-lg shadow-lg flex items-center gap-2 transition-all transform hover:scale-105 ${
              !gpsStatus?.isGpsLocked ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <span>{type.icon}</span>
            <span className="font-medium">{type.label}</span>
          </button>
        ))}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white text-gray-800 rounded-xl p-6 max-w-sm w-full mx-4">
        <h3 className="text-xl font-bold mb-4">Confirm Incident Report</h3>
        <p className="text-gray-600 mb-4">
          Report a <strong>{reportType}</strong> at your current location?
        </p>
        <p className="text-xs text-gray-500 mb-6">
          Location: {gpsStatus?.latitude?.toFixed(4)}, {gpsStatus?.longitude?.toFixed(4)}
        </p>

        <div className="flex gap-3">
          <button
            onClick={() => setShowConfirm(false)}
            className="flex-1 px-4 py-2 bg-gray-200 rounded-lg font-medium"
          >
            Cancel
          </button>
          <button
            onClick={confirmReport}
            disabled={isReporting}
            className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg font-medium disabled:opacity-50"
          >
            {isReporting ? 'Sending...' : 'Report'}
          </button>
        </div>
      </div>
    </div>
  );
}