import React, { useEffect } from 'react';

export default function GPS_STATUS_BAR({ gpsStatus }) {
  const getAccuracyLevel = (accuracy) => {
    if (!accuracy) return 'SCANNING';
    if (accuracy < 20) return 'EXCELLENT';
    if (accuracy < 50) return 'GOOD';
    return 'POOR';
  };

  const getStatusColor = (accuracy) => {
    if (!accuracy) return '#fbbf24'; // yellow
    if (accuracy < 20) return '#10b981'; // green
    if (accuracy < 50) return '#f59e0b'; // orange
    return '#ef4444'; // red
  };

  const speedReliability = gpsStatus.speed !== null && gpsStatus.speed > 0 ?
    (gpsStatus.speed < 10 ? 'LOW' : 'HIGH') : 'NONE';

  useEffect(() => {
    if (gpsStatus.accuracy && gpsStatus.accuracy > 20 && voiceAlertService) {
      voiceAlertService.speak(`GPS accuracy is ${getAccuracyLevel(gpsStatus.accuracy).toLowerCase()}`);
    }
  }, [gpsStatus.accuracy]);

  return (
    <div className="gps_status_bar">
      <div className="relative z-50 pointer-events-none">
        <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-slate-900/95 to-slate-800/90 backdrop-blur-sm border-b border-slate-600/50 p-4 flex flex-col sm:flex-row items-center justify-between gap-4">

          {/* GPS Dot Indicator */}
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className={`w-12 h-12 rounded-full border-2 border-white/20 flex items-center justify-center ${
                gpsStatus.isGpsLocked ? 'bg-green-500 animate-pulse' :
                gpsStatus.accuracy === 0 ? 'bg-red-500' : 'bg-yellow-500'
              }`}>
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1114.142-11.314M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>

              <div className={`absolute -top-1 -right-1 w-4 h-4 rounded-full border-2 border-slate-900 ${
                gpsStatus.isGpsLocked ? 'bg-green-400' :
                gpsStatus.accuracy === 0 ? 'bg-red-400' : 'bg-yellow-400'
              }`}></div>
            </div>

            {/* GPS Status Text */}
            <div>
              <div className="flex items-center space-x-2 mb-1">
                <span className={`font-bold text-lg ${
                  gpsStatus.isGpsLocked ? 'text-green-400' :
                  gpsStatus.accuracy === 0 ? 'text-red-400' : 'text-yellow-400'
                }`}>
                  {gpsStatus.isGpsLocked ?
                    `GPS ${getAccuracyLevel(gpsStatus.accuracy)}` :
                    gpsStatus.accuracy === 0 ? 'GPS DENIED' : 'ACQUIRING GPS...'}
                </span>

                {/* Speedometer indicator */}
                {gpsStatus.speed !== null && (
                  <span className="text-blue-300 text-lg font-semibold">
                    📍 {gpsStatus.speed.toFixed(1)} km/h
                  </span>
                )}

                {/* Heading indicator */}
                {gpsStatus.heading !== null && (
                  <span className="text-slate-300 text-sm">
                    🧭 {gpsStatus.heading?.toFixed(0) || '--'}°
                  </span>
                )}
              </div>

              {gpsStatus.accuracy && (
                <div className="text-xs text-slate-400 mb-1">
                  Position Accuracy: ±{Math.round(gpsStatus.accuracy)}m |
                  Speed Reliability: {speedReliability} |
                  Last updated: {gpsStatus.timestamp ? Math.round((Date.now() - gpsStatus.timestamp)/1000) : '--'}s ago
                </div>
              )}
            </div>
          </div>

          {/* Accuracy Progress Bar */}
          <div className="flex items-center space-x-3">
            <div className="text-right">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-xs text-slate-400 w-20 text-left">Position Quality:</span>
                <div className="h-2 w-48 rounded-full overflow-hidden bg-slate-700">
                  <div
                    className={`h-full transition-all duration-500 ${
                      !gpsStatus.accuracy ? 'bg-yellow-500' :
                      gpsStatus.accuracy < 20 ? 'bg-green-500' :
                      gpsStatus.accuracy < 50 ? 'bg-orange-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${Math.min(100, gpsStatus.accuracy ? 100 - gpsStatus.accuracy : 50)}%` }}
                  ></div>
                </div>
                <span className={`text-xs font-semibold w-12 ${
                  !gpsStatus.accuracy ? 'text-slate-400' :
                  gpsStatus.accuracy < 20 ? 'text-green-400' :
                  gpsStatus.accuracy < 50 ? 'text-orange-400' : 'text-red-400'
                }`}>
                  {gpsStatus.accuracy ?
                    `${Math.round(gpsStatus.accuracy)} m` : '--'}
                </span>
              </div>

              {gpsStatus.speed && (
                <div className="flex items-center space-x-2 mb-1">
                  <span className="text-xs text-slate-400 w-20 text-left">Speed Tracking:</span>
                  <div className="h-2 w-48 rounded-full overflow-hidden bg-slate-700">
                    <div
                      className={`h-full transition-all duration-500 ${
                        !gpsStatus.speed ? 'bg-slate-500' :
                        gpsStatus.speed < 60 ? 'bg-green-500' :
                        gpsStatus.speed < 100 ? 'bg-yellow-500' : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.min(100, (gpsStatus.speed || 0) / 1.4)}%` }}
                    ></div>
                  </div>
                </div>
              )}
            </div>

            {/* Status Indicator */}
            <div className="flex items-center space-x-2 bg-slate-800/50 px-3 py-1.5 rounded-lg">
              {gpsStatus.isGpsLocked ? (
                <>
                  <div className="w-2.5 h-2.5 bg-green-400 rounded-full animate-pulse shadow-lg shadow-green-400/50"></div>
                  <span className="text-xs font-semibold text-green-400 tracking-wide">GPS LOCKED</span>
                </>
              ) : gpsStatus.accuracy === 0 ? (
                <>
                  <div className="w-2.5 h-2.5 bg-red-400 rounded-full"></div>
                  <span className="text-xs font-semibold text-red-400 tracking-wide">GPS OFFLINE</span>
                </>
              ) : (
                <>
                  <div className="w-2.5 h-2.5 bg-yellow-400 rounded-full animate-pulse shadow-lg shadow-yellow-400/50"></div>
                  <span className="text-xs font-semibold text-yellow-400 tracking-wide">GPS SCANNING</span>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}