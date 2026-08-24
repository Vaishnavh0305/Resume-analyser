import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getCurrentUser, getUserStats, setCurrentUser, getUserTrips, Trip } from "../utils/api";
import { Navigation } from "./Navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Car,
  DollarSign,
  Shield,
  MapPin,
  Zap,
  Smile,
  TrendingUp,
  Loader2,
  LogOut,
  ChevronRight,
  Award
} from "lucide-react";

export function Dashboard() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    totalTrips: 0,
    totalDistance: 0,
    averageRiskScore: 0,
    currentPremium: 167,
    driverType: "New Driver",
  });
  const [recentTrips, setRecentTrips] = useState<Trip[]>([]);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate("/");
      return;
    }

    const fetchData = async () => {
      try {
        setIsLoading(true);
        const [userStats, userTrips] = await Promise.all([
          getUserStats(user.id),
          getUserTrips(user.id)
        ]);
        setStats(userStats);
        setRecentTrips(userTrips.slice(0, 3));
      } catch (err) {
        console.error("Failed to load data", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [navigate]);

  const user = getCurrentUser();

  const handleLogout = () => {
    setCurrentUser(null);
    navigate("/");
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="min-h-screen pb-24 overflow-x-hidden">
      {/* Premium Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-card-dark border-b border-white/5 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div 
              initial={{ rotate: -20, scale: 0.8 }}
              animate={{ rotate: 0, scale: 1 }}
              className="bg-blue-600 p-2 rounded-xl glow-primary"
            >
              <Car className="w-5 h-5 text-white" />
            </motion.div>
            <div>
              <h1 className="font-bold text-white tracking-tight">VANGUARD AI</h1>
              <p className="text-[10px] text-blue-400 uppercase tracking-widest font-bold">Safe Drive Protocol</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="p-2 rounded-lg hover:bg-white/5 text-gray-400 transition-colors"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-lg mx-auto px-6 pt-24 space-y-8"
      >
        {/* Welcome Section */}
        <motion.div variants={itemVariants} className="pt-4">
          <h2 className="text-2xl font-bold text-white">Hello, {user?.name.split(' ')[0]}</h2>
          <p className="text-gray-400 text-sm">Your safety report is ready for review.</p>
        </motion.div>

        {/* Main Score Ring Card */}
        <motion.div 
          variants={itemVariants}
          className="glass-card rounded-[2.5rem] p-8 relative overflow-hidden group"
        >
          <div className="absolute top-0 right-0 p-6 opacity-20 group-hover:opacity-40 transition-opacity">
            <Shield className="w-24 h-24 text-blue-500" />
          </div>

          <div className="relative z-10 flex flex-col items-center">
            <div className="relative w-48 h-48 mb-6 flex items-center justify-center">
              {/* Outer Circular Progress */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  className="text-white/5"
                />
                <motion.circle
                  cx="96"
                  cy="96"
                  r="88"
                  stroke="currentColor"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={552}
                  initial={{ strokeDashoffset: 552 }}
                  animate={{ strokeDashoffset: 552 - (552 * (stats.averageRiskScore || 0)) / 100 }}
                  transition={{ duration: 1.5, ease: "easeOut" }}
                  className={`drop-shadow-lg ${
                    stats.averageRiskScore >= 80 ? "text-green-500" :
                    stats.averageRiskScore >= 50 ? "text-blue-500" : "text-red-500"
                  }`}
                />
              </svg>
              
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <motion.span 
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-6xl font-black text-white text-glow"
                >
                  {isLoading ? "..." : stats.averageRiskScore || "--"}
                </motion.span>
                <span className="text-xs text-blue-400 font-bold uppercase tracking-wider">Safety Score</span>
              </div>
            </div>

            <div className="w-full bg-white/5 rounded-2xl p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Award className={`w-5 h-5 ${
                  stats.driverType === "Safe Driver" ? "text-green-400" :
                  stats.driverType === "Moderate Driver" ? "text-blue-400" : "text-red-400"
                }`} />
                <span className="font-semibold text-white">{stats.driverType}</span>
              </div>
              <span className="text-xs text-gray-500">{stats.totalTrips} Trips analyzed</span>
            </div>
          </div>
        </motion.div>

        {/* Dynamic Premium Feature */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4">
          <div className="glass-card-dark rounded-3xl p-6 border border-white/5">
            <div className="bg-blue-500/10 w-10 h-10 rounded-xl flex items-center justify-center mb-3">
              <DollarSign className="w-5 h-5 text-blue-400" />
            </div>
            <p className="text-xs text-gray-400 mb-1">Nex-Gen Premium</p>
            <p className="text-2xl font-bold text-white">${stats.currentPremium}</p>
          </div>

          <div className="glass-card-dark rounded-3xl p-6 border border-white/5">
            <div className="bg-purple-500/10 w-10 h-10 rounded-xl flex items-center justify-center mb-3">
              <TrendingUp className="w-5 h-5 text-purple-400" />
            </div>
            <p className="text-xs text-gray-400 mb-1">Total Distance</p>
            <p className="text-2xl font-bold text-white">{Math.round(stats.totalDistance)} <span className="text-xs font-normal text-gray-500">km</span></p>
          </div>
        </motion.div>

        {/* Action Quick Access */}
        <motion.div variants={itemVariants} className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest px-1">Quick Actions</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <button
              onClick={() => navigate("/drive")}
              className="bg-blue-600 hover:bg-blue-500 text-white p-6 rounded-[2rem] glow-primary transition-all active:scale-95 group flex flex-col items-center gap-3"
            >
              <div className="bg-white/20 p-3 rounded-2xl transition-transform group-hover:scale-110">
                <Zap className="w-6 h-6 fill-white" />
              </div>
              <span className="font-bold text-sm">Record Trip</span>
            </button>
            <button
              onClick={() => navigate("/history")}
              className="glass-card hover:bg-white/5 text-white p-6 rounded-[2rem] transition-all active:scale-95 group flex flex-col items-center gap-3"
            >
              <div className="bg-white/5 p-3 rounded-2xl transition-transform group-hover:scale-110">
                <MapPin className="w-6 h-6 text-blue-400" />
              </div>
              <span className="font-bold text-sm">Explorer</span>
            </button>
          </div>
        </motion.div>

        {/* Recent Timeline */}
        <motion.div variants={itemVariants} className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-sm font-bold text-white uppercase tracking-widest">Recent Activity</h3>
            <button onClick={() => navigate("/history")} className="text-xs text-blue-400 font-bold hover:underline">Full Log</button>
          </div>

          <div className="space-y-3">
            {isLoading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="w-8 h-8 animate-spin text-blue-500/50" />
              </div>
            ) : recentTrips.length === 0 ? (
              <div className="glass-card rounded-[2rem] p-10 text-center">
                <Smile className="w-12 h-12 text-gray-600 mx-auto mb-4" />
                <p className="text-white font-bold">Awaiting telemetry</p>
                <p className="text-xs text-gray-500 mt-1">Start your first drive to see data.</p>
              </div>
            ) : (
              recentTrips.map((trip) => (
                <motion.div
                  key={trip.id}
                  whileHover={{ x: 5 }}
                  onClick={() => navigate("/history")}
                  className="glass-card-dark rounded-2xl p-4 flex items-center justify-between cursor-pointer border border-white/0 hover:border-white/10 transition-all"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                      trip.riskScore >= 80 ? "bg-green-500/10 text-green-400" :
                      trip.riskScore >= 50 ? "bg-blue-500/10 text-blue-400" : "bg-red-500/10 text-red-100"
                    }`}>
                      <Car className="w-6 h-6" />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white">
                        {new Date(trip.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </p>
                      <p className="text-[10px] text-gray-500 font-bold uppercase">
                        {Math.round(trip.distance)} KM • {Math.round(trip.duration)} MIN
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <p className={`text-lg font-black ${
                        trip.riskScore >= 80 ? "text-green-400" :
                        trip.riskScore >= 50 ? "text-blue-400" : "text-red-400"
                      }`}>{trip.riskScore}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-600" />
                  </div>
                </motion.div>
              ))
            )}
          </div>
        </motion.div>
      </motion.div>

      <Navigation />
    </div>
  );
}