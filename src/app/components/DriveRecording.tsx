import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { getCurrentUser, analyzeTrip } from "../utils/api";
import { Navigation } from "./Navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Play,
  Square,
  Gauge,
  Navigation as NavigationIcon,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Zap,
  Radio,
  Map as MapIcon,
  ChevronLeft
} from "lucide-react";

export interface SensorData {
  timestamp: number;
  speed: number;
  acceleration: number;
  gyro: number;
  lat: number;
  lng: number;
}

export function DriveRecording() {
  const navigate = useNavigate();
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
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

  const startSimulation = () => {
    setIsSimulating(true);
    startRecording(true);
  };

  const startRecording = async (simulator = false) => {
    setIsRecording(true);
    setSensorData([]);
    setElapsedTime(0);
    setEvents({ harsh_braking: 0, rapid_accel: 0, sharp_turns: 0 });
    startTimeRef.current = Date.now();

    if (!simulator) {
      // Real sensor logic
      if (typeof (window as any).DeviceMotionEvent !== 'undefined' && typeof (window as any).DeviceMotionEvent.requestPermission === 'function') {
        try {
          const permission = await (window as any).DeviceMotionEvent.requestPermission();
          if (permission !== 'granted') alert('Sensor permission denied');
        } catch (e) { console.error(e); }
      }

      if (navigator.geolocation) {
        watchIdRef.current = navigator.geolocation.watchPosition(
          (pos) => {
            if (pos.coords.speed !== null) latestRealSpeed.current = pos.coords.speed * 3.6;
            latestLat.current = pos.coords.latitude;
            latestLng.current = pos.coords.longitude;
          },
          (err) => console.log(err),
          { enableHighAccuracy: true }
        );
      }
      window.addEventListener('devicemotion', handleDeviceMotion);
    }

    intervalRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setElapsedTime(elapsed);

      let speed = latestRealSpeed.current;
      let accel = latestRealAccel.current;
      let gyro = latestRealGyro.current;
      let lat = latestLat.current;
      let lng = latestLng.current;

      if (simulator) {
        // Mock data logic
        // Base behavior: cruising
        speed = 50 + Math.sin(elapsed / 5) * 5;
        accel = Math.sin(elapsed / 2) * 2;
        gyro = Math.cos(elapsed / 10) * 0.2;

        // Scripted events
        if (elapsed === 5) { // Harsh braking
          speed = 20;
          accel = -5;
          setEvents(p => ({ ...p, harsh_braking: p.harsh_braking + 1 }));
        }
        if (elapsed === 10) { // Sharp turn
          gyro = 1.2;
          setEvents(p => ({ ...p, sharp_turns: p.sharp_turns + 1 }));
        }
        if (elapsed === 15) { // Rapid Accel
          speed = 80;
          accel = 4.5;
          setEvents(p => ({ ...p, rapid_accel: p.rapid_accel + 1 }));
        }

        // Auto-stop after 20 seconds for demo
        if (elapsed >= 20) {
          stopRecording();
        }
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

      if (!simulator) {
        if (accel < -3) setEvents((prev) => ({ ...prev, harsh_braking: prev.harsh_braking + 1 }));
        if (accel > 3) setEvents((prev) => ({ ...prev, rapid_accel: prev.rapid_accel + 1 }));
        if (Math.abs(gyro) > 0.5) setEvents((prev) => ({ ...prev, sharp_turns: prev.sharp_turns + 1 }));
      }
    }, 1000);
  };

  const stopRecording = async () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    window.removeEventListener('devicemotion', handleDeviceMotion);

    setIsRecording(false);
    setIsSimulating(false);

    if (sensorData.length > 5) {
      const user = getCurrentUser();
      if (user) {
        try {
          setIsAnalyzing(true);
          const { analysis } = await analyzeTrip(user.id, sensorData);
          navigate("/stats", { state: { latestAnalysis: analysis } });
        } catch (error) {
          console.error(error);
          alert("Analysis failed. Try again.");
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
    <div className="min-h-screen pb-24 bg-black text-white overflow-hidden">
      {/* HUD Header */}
      <header className="p-6 flex items-center justify-between">
        <button onClick={() => navigate("/dashboard")} className="p-2 bg-white/5 rounded-xl">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-black tracking-[0.3em] text-blue-500 uppercase">Telemetry Link</span>
          <div className="flex items-center gap-2">
            <Radio className={`w-3 h-3 ${isRecording ? 'text-red-500 animate-pulse' : 'text-gray-600'}`} />
            <span className="text-xs font-bold uppercase tracking-wider">{isRecording ? 'Live Feed' : 'Offline'}</span>
          </div>
        </div>
        <div className="w-10" />
      </header>

      <main className="max-w-lg mx-auto px-6 space-y-8">
        {/* Main Speedometer / Visualizer */}
        <div className="relative h-64 flex items-center justify-center">
          <AnimatePresence>
            {isRecording && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <div className="w-48 h-48 rounded-full border border-blue-500/20 flex items-center justify-center">
                  <motion.div 
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ repeat: Infinity, duration: 2 }}
                    className="w-40 h-40 rounded-full border-2 border-blue-500/50 flex items-center justify-center"
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="relative text-center z-10">
            <motion.p 
              key={currentSpeed}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className="text-8xl font-black tracking-tighter text-glow"
            >
              {Math.round(currentSpeed)}
            </motion.p>
            <p className="text-blue-400 font-black uppercase tracking-[0.2em] text-xs">Kilometers / Hour</p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="glass-card-dark rounded-3xl p-5 border border-white/5">
            <div className="flex items-center gap-2 mb-3">
              <Clock className="w-4 h-4 text-blue-500" />
              <span className="text-[10px] font-bold text-gray-500 uppercase">Duration</span>
            </div>
            <p className="text-2xl font-black">{formatTime(elapsedTime)}</p>
          </div>
          <div className="glass-card-dark rounded-3xl p-5 border border-white/5">
            <div className="flex items-center gap-2 mb-3">
              <Activity className="w-4 h-4 text-purple-500" />
              <span className="text-[10px] font-bold text-gray-500 uppercase">G-Force</span>
            </div>
            <p className="text-2xl font-black">{(currentAccel / 9.8).toFixed(2)}<span className="text-xs font-normal text-gray-500 ml-1">G</span></p>
          </div>
        </div>

        {/* Events Counter HUD */}
        <div className="glass-card rounded-[2.5rem] p-8 space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-black uppercase tracking-widest text-gray-400">Security Violations</h3>
            <Zap className={`w-4 h-4 ${events.harsh_braking + events.sharp_turns > 0 ? 'text-red-500 animate-bounce' : 'text-gray-700'}`} />
          </div>

          <div className="space-y-4">
            <HUDItem label="Harsh Braking" count={events.harsh_braking} color="text-red-500" />
            <HUDItem label="Over-Speeding" count={0} color="text-yellow-500" />
            <HUDItem label="Sharp Corner" count={events.sharp_turns} color="text-orange-500" />
          </div>
        </div>

        {/* Control Button */}
        <div className="fixed bottom-32 left-0 right-0 px-6 flex flex-col gap-4">
          {!isRecording ? (
            <>
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => startRecording(false)}
                className="w-full bg-blue-600 py-6 rounded-3xl font-black text-white glow-primary flex items-center justify-center gap-3"
              >
                <Play className="w-6 h-6 fill-white" />
                START LIVE RECORDING
              </motion.button>
              <button
                onClick={startSimulation}
                className="w-full bg-white/5 border border-white/10 py-5 rounded-3xl font-bold text-gray-400 flex items-center justify-center gap-3"
              >
                <Zap className="w-5 h-5" />
                SIMULATE PROTOCOL (20S)
              </button>
            </>
          ) : (
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={stopRecording}
              className="w-full bg-red-600 py-6 rounded-3xl font-black text-white shadow-[0_0_30px_rgba(220,38,38,0.5)] flex items-center justify-center gap-3"
            >
              {isAnalyzing ? (
                <Loader2 className="w-6 h-6 animate-spin" />
              ) : (
                <>
                  <Square className="w-6 h-6 fill-white" />
                  TERMINATE SESSION
                </>
              )}
            </motion.button>
          )}
        </div>
      </main>

      <Navigation />
    </div>
  );
}

function HUDItem({ label, count, color }: { label: string, count: number, color: string }) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 pb-2">
      <span className="text-sm font-bold text-white/50">{label}</span>
      <span className={`text-xl font-black ${count > 0 ? color : 'text-white/10'}`}>{count}</span>
    </div>
  );
}