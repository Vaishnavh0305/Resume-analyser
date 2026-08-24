import { useEffect, useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router";
import { getCurrentUser, getUserTrips } from "../utils/api";
import { Navigation } from "./Navigation";
import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  Award,
  AlertCircle,
  Target,
  DollarSign,
  Activity,
  Zap,
  Gauge,
  Navigation as NavigationIcon,
  ChevronLeft
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from "recharts";

export function Stats() {
  const navigate = useNavigate();
  const location = useLocation();
  const [trips, setTrips] = useState<any[]>([]);
  const [latestAnalysis, setLatestAnalysis] = useState<any>(null);

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate("/");
      return;
    }

    const loadTrips = async () => {
      try {
        const userTrips = await getUserTrips(user.id);
        setTrips([...userTrips].reverse());
      } catch (err) {
        console.error("Failed to load trips", err);
      }
    };
    
    loadTrips();

    if (location.state?.latestAnalysis) {
      setLatestAnalysis(location.state.latestAnalysis);
    }
  }, [navigate, location]);

  const averageScore =
    trips.length > 0
      ? Math.round(
          trips.reduce((sum, trip) => sum + trip.riskScore, 0) / trips.length
        )
      : 0;

  const scoreImprovement =
    trips.length >= 2
      ? trips[trips.length - 1].riskScore - trips[trips.length - 2].riskScore
      : 0;

  const chartData = useMemo(() => {
    return trips.slice(-10).map((trip, index) => ({
      name: `T${index + 1}`,
      score: trip.riskScore,
    }));
  }, [trips]);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="min-h-screen pb-24 bg-black text-white">
      {/* HUD Header */}
      <header className="p-6 flex items-center justify-between glass-card-dark border-b border-white/5 sticky top-0 z-50">
        <button onClick={() => navigate("/dashboard")} className="p-2 bg-white/5 rounded-xl">
          <ChevronLeft className="w-6 h-6" />
        </button>
        <div className="flex flex-col items-center">
          <span className="text-[10px] font-black tracking-[0.3em] text-blue-500 uppercase">Analysis Engine</span>
          <h1 className="text-sm font-bold tracking-tight">VANGUARD STATS</h1>
        </div>
        <div className="w-10" />
      </header>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-lg mx-auto px-6 pt-8 space-y-8"
      >
        {/* Real-time Insights Card */}
        {latestAnalysis && (
          <motion.div variants={itemVariants} className="glass-card rounded-[2.5rem] p-8 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-blue-400" />
                <span className="text-xs font-black uppercase tracking-widest text-gray-400">Latest Intelligence</span>
              </div>
              <span className={`text-[10px] font-bold px-2 py-1 rounded-md border ${
                latestAnalysis.risk_score >= 80 ? 'border-green-500/20 text-green-400' : 'border-blue-500/20 text-blue-400'
              }`}>{latestAnalysis.driver_type.toUpperCase()}</span>
            </div>

            <div className="flex items-center justify-center py-4">
              <div className="text-center relative">
                <p className="text-7xl font-black text-white text-glow">{latestAnalysis.risk_score}</p>
                <p className="text-[10px] font-black text-blue-500 uppercase tracking-widest mt-1">Safety Index</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <Activity className="w-3 h-3 text-red-500" />
                  <span className="text-[8px] font-bold text-gray-500 uppercase">Braking Violations</span>
                </div>
                <p className="text-xl font-bold">{latestAnalysis.features.harsh_braking_count}</p>
              </div>
              <div className="bg-white/5 rounded-2xl p-4 border border-white/5">
                <div className="flex items-center gap-2 mb-1">
                  <NavigationIcon className="w-3 h-3 text-orange-500" />
                  <span className="text-[8px] font-bold text-gray-500 uppercase">Turn Violations</span>
                </div>
                <p className="text-xl font-bold">{latestAnalysis.features.sharp_turns}</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Global Stats Grid */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4">
          <div className="glass-card-dark rounded-3xl p-6 border border-white/5">
            <div className="flex items-center gap-2 mb-3">
              <Target className="w-4 h-4 text-green-500" />
              <span className="text-[10px] font-bold text-gray-500 uppercase">Lifetime Avg</span>
            </div>
            <p className="text-3xl font-black">{averageScore}</p>
          </div>
          <div className="glass-card-dark rounded-3xl p-6 border border-white/5">
            <div className="flex items-center gap-2 mb-3">
              {scoreImprovement >= 0 ? <TrendingUp className="w-4 h-4 text-blue-500" /> : <TrendingDown className="w-4 h-4 text-red-500" />}
              <span className="text-[10px] font-bold text-gray-500 uppercase">Velocity</span>
            </div>
            <p className={`text-3xl font-black ${scoreImprovement >= 0 ? 'text-blue-500' : 'text-red-500'}`}>
              {scoreImprovement > 0 ? `+${scoreImprovement}` : scoreImprovement}
            </p>
          </div>
        </motion.div>

        {/* Chart Section */}
        {chartData.length > 0 && (
          <motion.div variants={itemVariants} className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest px-1">Progression Log</h3>
            <div className="glass-card rounded-[2.5rem] p-8 pt-10">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={chartData}>
                  <defs>
                    <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#3b82f6" stopOpacity={1}/>
                      <stop offset="100%" stopColor="#1d4ed8" stopOpacity={0.4}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262626" vertical={false} />
                  <XAxis 
                    dataKey="name" 
                    stroke="#404040" 
                    fontSize={10} 
                    fontWeight={900}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis 
                    domain={[0, 100]} 
                    stroke="#404040" 
                    fontSize={10} 
                    fontWeight={900}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip 
                    cursor={{fill: 'rgba(255,255,255,0.05)'}}
                    contentStyle={{ 
                      backgroundColor: '#000', 
                      border: '1px solid #333',
                      borderRadius: '16px',
                      fontSize: '12px'
                    }}
                  />
                  <Bar dataKey="score" radius={[8, 8, 8, 8]} barSize={20}>
                    {chartData.map((entry, index) => (
                      <Cell 
                        key={`cell-${index}`} 
                        fill={entry.score >= 80 ? '#22c55e' : entry.score >= 50 ? 'url(#barGradient)' : '#ef4444'} 
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        )}

        {/* AI Recommendations */}
        <motion.div variants={itemVariants} className="space-y-4">
          <div className="flex items-center gap-2 px-1">
             <AlertCircle className="w-4 h-4 text-blue-500" />
             <h3 className="text-xs font-black uppercase tracking-widest">Cognitive Advice</h3>
          </div>
          
          <div className="glass-card-dark rounded-3xl p-6 border border-white/5">
            {averageScore >= 80 ? (
              <p className="text-sm text-gray-400 leading-relaxed font-medium">
                Excellent operational security. Your safety index is in the top 5%. Maintaining this level will secure maximum premium discounts.
              </p>
            ) : averageScore >= 50 ? (
              <div className="space-y-4">
                <p className="text-sm text-blue-400 font-bold tracking-tight">Protocol Optimization Required:</p>
                <div className="space-y-3">
                  <Tip icon={<Gauge className="w-4 h-4" />} text="Stabilize braking pressure in transit zones." />
                  <Tip icon={<NavigationIcon className="w-4 h-4" />} text="Smooth steering input during horizontal maneuvers." />
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-red-500 font-bold tracking-tight">Critical Risk Detected:</p>
                <p className="text-sm text-gray-400 leading-relaxed">
                  Your safety index has dropped below threshold. Immediate correction of high-G force events (harsh braking) is required to prevent premium escalation.
                </p>
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>

      <Navigation />
    </div>
  );
}

function Tip({ icon, text }: { icon: React.ReactNode, text: string }) {
  return (
    <div className="flex items-center gap-3">
      <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
        {icon}
      </div>
      <p className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">{text}</p>
    </div>
  );
}