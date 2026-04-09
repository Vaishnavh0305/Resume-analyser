import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { getCurrentUser, analyzeTrip } from "../utils/api";

export interface SensorData {
  timestamp: number;
  speed: number;
  acceleration: number;
  gyro: number;
  lat: number;
  lng: number;
}
import { Navigation } from "./Navigation";
import {
  Play,
  Square,
  Gauge,
  Navigation as NavigationIcon,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
} from "lucide-react";

export function DriveRecording() {
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [sensorData, setSensorData] = useState<SensorData[]>([]);
  const [currentSpeed, setCurrentSpeed] = useState(0);
  const [currentAccel, setCurrentAccel] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [events, setEvents] = useState({
    harsh_braking: 0,
    rapid_accel: 0,
    sharp_turns: 0,
  });
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const watchIdRef = useRef<number | null>(null);
  const [useRealSensors, setUseRealSensors] = useState(false);
  const latestRealSpeed = useRef(0);
  const latestRealAccel = useRef(0);
  const latestRealGyro = useRef(0);
  const latestLat = useRef(37.7749);
  const latestLng = useRef(-122.4194);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate("/");
    }
  }, [navigate]);

  const handleDeviceMotion = (e: DeviceMotionEvent) => {
    const acc = e.acceleration;
    if (acc) {
      latestRealAccel.current = acc.y || 0; 
    }
    const rot = e.rotationRate;
    if (rot) {
      latestRealGyro.current = rot.gamma ? rot.gamma / 57.2958 : 0; 
    }
  };

  const requestPermissions = async () => {
    if (useRealSensors && typeof (window as any).DeviceMotionEvent !== 'undefined' && typeof (window as any).DeviceMotionEvent.requestPermission === 'function') {
      try {
        const permission = await (window as any).DeviceMotionEvent.requestPermission();
        if (permission !== 'granted') {
          alert('Sensor permission denied');
          return false;
        }
      } catch (e) {
        console.error("DeviceMotionEvent permission request error:", e);
        return false;
      }
    }
    return true;
  };

  const startRecording = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    setIsRecording(true);
    setSensorData([]);
    setElapsedTime(0);
    setEvents({ harsh_braking: 0, rapid_accel: 0, sharp_turns: 0 });
    startTimeRef.current = Date.now();

    if (useRealSensors) {
      if (navigator.geolocation) {
        watchIdRef.current = navigator.geolocation.watchPosition(
          (pos) => {
            if (pos.coords.speed !== null) {
              latestRealSpeed.current = pos.coords.speed * 3.6; // m/s to km/h
            }
            latestLat.current = pos.coords.latitude;
            latestLng.current = pos.coords.longitude;
          },
          (err) => console.log("Geolocation error:", err),
          { enableHighAccuracy: true }
        );
      }
      window.addEventListener('devicemotion', handleDeviceMotion);
    }

    intervalRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setElapsedTime(elapsed);

      let speed = 0;
      let accel = 0;
      let gyro = 0;
      let lat = latestLat.current;
      let lng = latestLng.current;

      if (useRealSensors) {
        speed = latestRealSpeed.current;
        accel = latestRealAccel.current;
        gyro = latestRealGyro.current;
      } else {
        speed = 40 + Math.random() * 40;
        accel = (Math.random() - 0.5) * 4;
        gyro = (Math.random() - 0.5) * 0.6;
        lat = 37.7749 + (Math.random() - 0.5) * 0.01;
        lng = -122.4194 + (Math.random() - 0.5) * 0.01;
      }

      setCurrentSpeed(speed);
      setCurrentAccel(accel);

      const dataPoint: SensorData = {
        timestamp: Date.now(),
        speed,
        acceleration: accel,
        gyro,
        lat,
        lng,
      };

      setSensorData((prev) => [...prev, dataPoint]);

      // Track events
      if (accel < -3) {
        setEvents((prev) => ({ ...prev, harsh_braking: prev.harsh_braking + 1 }));
      }
      if (accel > 3) {
        setEvents((prev) => ({ ...prev, rapid_accel: prev.rapid_accel + 1 }));
      }
      if (Math.abs(gyro) > 0.5) {
        setEvents((prev) => ({ ...prev, sharp_turns: prev.sharp_turns + 1 }));
      }
    }, 1000);
  };

  const stopRecording = async () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    window.removeEventListener('devicemotion', handleDeviceMotion);

    setIsRecording(false);

    if (sensorData.length > 0) {
      const user = getCurrentUser();

      if (user) {
        try {
          setIsAnalyzing(true);
          const { trip, analysis } = await analyzeTrip(user.id, sensorData);
          // Navigate to results
          navigate("/stats", { state: { latestAnalysis: analysis } });
        } catch (error) {
          console.error("Failed to analyze trip:", error);
          alert("Failed to analyze trip. Please check console.");
        } finally {
          setIsAnalyzing(false);
        }
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="min-h-screen bg-gray-900 pb-20">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-b-3xl shadow-lg">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-2">Drive Recording</h1>
          <p className="text-indigo-100">
            {isAnalyzing ? "Analyzing trip data..." : (isRecording ? "Recording your drive..." : "Ready to start recording")}
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Info Box - Explanation of Speed/Acceleration */}
        <div className="bg-blue-900/30 border border-blue-700 rounded-xl p-4 mb-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-blue-300 font-medium flex items-center gap-2">
              <Activity className="w-4 h-4" />
              Sensor Configuration
            </h3>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={useRealSensors}
                onChange={(e) => setUseRealSensors(e.target.checked)}
                disabled={isRecording}
                className="w-4 h-4 text-indigo-600 bg-gray-700 border-gray-600 rounded focus:ring-indigo-500 disabled:opacity-50"
              />
              <span className="text-sm text-blue-200">Use Real Sensors</span>
            </label>
          </div>
          
          <p className="text-blue-200 text-sm mb-2">
            {useRealSensors 
              ? "App is configured to read true GPS and accelerometer data from your device. Ensure you grant permissions." 
              : "This demo simulates smartphone sensors that would normally collect real driving data:"}
          </p>
          {!useRealSensors && (
            <>
              <ul className="text-blue-200 text-sm space-y-1 ml-4">
                <li><strong>• Speed:</strong> GPS-based simulated (40-80 km/h range)</li>
                <li><strong>• Acceleration:</strong> Accelerometer sensor simulated (-2 to +2 m/s²)</li>
                <li><strong>• Gyroscope:</strong> Simulated turns and sharp maneuvers</li>
              </ul>
              <p className="text-blue-300 text-xs mt-2">
                Events: Harsh braking (&lt; -3 m/s²), Rapid acceleration (&gt; 3 m/s²), Sharp turns (&gt; 0.5 rad/s)
              </p>
            </>
          )}
        </div>

        {/* Status Card */}
        <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 mb-6">
          <div className="flex items-center justify-center mb-6">
            <div
              className={`w-32 h-32 rounded-full flex items-center justify-center ${
                isRecording
                  ? "bg-red-900/40 animate-pulse"
                  : "bg-gray-700"
              }`}
            >
              {isRecording ? (
                <div className="w-16 h-16 bg-red-500 rounded-lg"></div>
              ) : (
                <Play className="w-16 h-16 text-gray-500" />
              )}
            </div>
          </div>

          <div className="text-center mb-6">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-gray-400" />
              <p className="text-3xl font-bold text-white">
                {formatTime(elapsedTime)}
              </p>
            </div>
            <p className="text-gray-400">
              {isRecording ? "Trip Duration" : "Start a trip to begin"}
            </p>
          </div>

          <button
            onClick={isRecording ? stopRecording : startRecording}
            disabled={isAnalyzing}
            className={`w-full py-4 rounded-xl font-medium text-white transition-colors disabled:opacity-50 ${
              isRecording
                ? "bg-red-600 hover:bg-red-700"
                : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            {isAnalyzing ? (
              <span className="flex items-center justify-center gap-2">
                <Activity className="w-5 h-5 animate-spin" />
                Analyzing...
              </span>
            ) : isRecording ? (
              <span className="flex items-center justify-center gap-2">
                <Square className="w-5 h-5" />
                Stop Recording
              </span>
            ) : (
              <span className="flex items-center justify-center gap-2">
                <Play className="w-5 h-5" />
                Start Recording
              </span>
            )}
          </button>
        </div>

        {/* Live Stats */}
        {isRecording && (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="font-bold text-white mb-4">Live Stats</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gray-700 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Gauge className="w-5 h-5 text-blue-400" />
                  <p className="text-gray-400 text-sm">Speed</p>
                </div>
                <p className="text-2xl font-bold text-white">
                  {currentSpeed.toFixed(0)}
                </p>
                <p className="text-gray-400 text-sm">km/h</p>
              </div>

              <div className="bg-gray-700 rounded-xl p-4">
                <div className="flex items-center gap-3 mb-2">
                  <Activity className="w-5 h-5 text-purple-400" />
                  <p className="text-gray-400 text-sm">Acceleration</p>
                </div>
                <p className="text-2xl font-bold text-white">
                  {currentAccel.toFixed(1)}
                </p>
                <p className="text-gray-400 text-sm">m/s²</p>
              </div>
            </div>
          </div>
        )}

        {/* Events Counter */}
        {isRecording && (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6">
            <h2 className="font-bold text-white mb-4">Detected Events</h2>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-red-900/20 border border-red-800 rounded-lg">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-red-400" />
                  <span className="font-medium text-white">
                    Harsh Braking
                  </span>
                </div>
                <span className="text-2xl font-bold text-red-400">
                  {events.harsh_braking}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-yellow-900/20 border border-yellow-800 rounded-lg">
                <div className="flex items-center gap-3">
                  <AlertTriangle className="w-5 h-5 text-yellow-400" />
                  <span className="font-medium text-white">
                    Rapid Acceleration
                  </span>
                </div>
                <span className="text-2xl font-bold text-yellow-400">
                  {events.rapid_accel}
                </span>
              </div>

              <div className="flex items-center justify-between p-3 bg-orange-900/20 border border-orange-800 rounded-lg">
                <div className="flex items-center gap-3">
                  <NavigationIcon className="w-5 h-5 text-orange-400" />
                  <span className="font-medium text-white">Sharp Turns</span>
                </div>
                <span className="text-2xl font-bold text-orange-400">
                  {events.sharp_turns}
                </span>
              </div>
            </div>

            <div className="mt-6 p-4 bg-indigo-900/20 border border-indigo-800 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-5 h-5 text-indigo-400" />
                <h3 className="font-medium text-white">
                  Drive Safely
                </h3>
              </div>
              <p className="text-gray-300 text-sm">
                Maintain smooth acceleration and braking to improve your risk score. Anticipate traffic changes ahead.
              </p>
            </div>
          </div>
        )}
      </div>

      <Navigation />
    </div>
  );
}