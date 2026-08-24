import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getCurrentUser, getUserTrips, Trip } from "../utils/api";
import { Navigation } from "./Navigation";
import { motion } from "framer-motion";
import {
  Calendar,
  Clock,
  MapPin,
  TrendingUp,
  ChevronRight,
  Award,
  ChevronLeft,
  Activity,
  Zap,
  Shield
} from "lucide-react";

export function History() {
  const navigate = useNavigate();
  const [trips, setTrips] = useState<Trip[]>([]);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate("/");
      return;
    }

    const loadTrips = async () => {
      try {
        const userTrips = await getUserTrips(user.id);
        setTrips(userTrips); 
      } catch (err) {
        console.error("Failed to load trips", err);
      }
    };

    loadTrips();
  }, [navigate]);

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (timestamp: number) => {
    return new Date(timestamp).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { x: -20, opacity: 0 },
    visible: { x: 0, opacity: 1 }
  };

  return (
    <div className="min-h-screen pb-24 bg-black text-white">
      {/* HUD Header */}
      <header className="p-6 flex items-center justify-between glass-card-dark border-b border-white/5 sticky top-0 z-50">
        <button onClick={() => navigate("/dashboard")} className="p-2 bg-white/5 rounded-xl">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-black tracking-[0.3em] text-blue-500 uppercase">Mission Logs</span>
          <h1 className="text-sm font-bold tracking-tight">OPERATIONAL HISTORY</h1>
        </div>
        <div className="w-10" />
      </header>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-lg mx-auto px-6 pt-8 space-y-8"
      >
        {trips.length === 0 ? (
          <div className="glass-card rounded-[2.5rem] p-12 text-center">
            <div className="bg-white/5 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6">
              <Shield className="w-10 h-10 text-gray-700" />
            </div>
            <h2 className="text-xl font-black text-white mb-2">ARCHIVE EMPTY</h2>
            <p className="text-gray-500 text-sm mb-8">No telemetry data recorded in current sector.</p>
            <button
              onClick={() => navigate("/drive")}
              className="w-full bg-blue-600 py-4 rounded-2xl font-black text-white glow-primary"
            >
              INITIATE DRIVE
            </button>
          </div>
        ) : (
          <>
            {/* Quick Summary Grid */}
            <div className="grid grid-cols-3 gap-3">
              <SummaryCard label="Total" value={trips.length} sub="Logs" />
              <SummaryCard label="Distance" value={Math.round(trips.reduce((s,t)=>s+t.distance, 0))} sub="KM" />
              <SummaryCard label="Avg" value={Math.round(trips.reduce((s,t)=>s+t.riskScore,0)/trips.length)} sub="Idx" />
            </div>

            {/* List */}
            <div className="space-y-4">
              <h3 className="text-[10px] font-black uppercase tracking-widest text-gray-500 px-1">Chronological Feed</h3>
              {trips.map((trip) => (
                <motion.div
                  key={trip.id}
                  variants={itemVariants}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => navigate("/stats", { 
                    state: { 
                      latestAnalysis: {
                        risk_score: trip.riskScore,
                        driver_type: trip.driverType,
                        premium: trip.premium,
                        features: trip.features
                      } 
                    } 
                  })}
                  className="glass-card rounded-3xl p-5 border border-white/0 hover:border-white/10 transition-all cursor-pointer group"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${
                        trip.riskScore >= 80 ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' :
                        trip.riskScore >= 50 ? 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.6)]' : 'bg-red-500'
                      }`} />
                      <span className="text-xs font-black text-white/50">{formatDate(trip.date).toUpperCase()}</span>
                    </div>
                    <span className="text-[10px] font-bold text-gray-600 tracking-wider">REF:{trip.id.slice(-6).toUpperCase()}</span>
                  </div>

                  <div className="flex items-end justify-between">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-blue-500" />
                        <p className="text-lg font-black text-white">{trip.driverType}</p>
                      </div>
                      <p className="text-[10px] font-bold text-gray-500 uppercase">
                        {Math.round(trip.distance)} KM • {Math.round(trip.duration)} MIN • ${trip.premium}/MO
                      </p>
                    </div>
                    <div className="text-right">
                      <p className={`text-3xl font-black ${
                         trip.riskScore >= 80 ? 'text-green-400' :
                         trip.riskScore >= 50 ? 'text-blue-400' : 'text-red-400'
                      }`}>{trip.riskScore}</p>
                      <ChevronRight className="w-4 h-4 text-gray-700 ml-auto" />
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </>
        )}
      </motion.div>

      <Navigation />
    </div>
  );
}

function SummaryCard({ label, value, sub }: { label: string, value: number, sub: string }) {
  return (
    <div className="glass-card-dark rounded-2xl p-4 border border-white/5 text-center">
      <p className="text-[8px] font-black text-blue-500 uppercase tracking-widest mb-1">{label}</p>
      <p className="text-xl font-black text-white">{value}</p>
      <p className="text-[8px] font-bold text-gray-600 uppercase mt-0.5">{sub}</p>
    </div>
  );
}