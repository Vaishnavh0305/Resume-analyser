import { useEffect, useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router";
import { getCurrentUser, getUserTrips } from "../utils/api";
import { Navigation } from "./Navigation";
import {
  TrendingUp,
  TrendingDown,
  Award,
  AlertCircle,
  Target,
  DollarSign,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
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
        // Backend returns DESC, but we need ASC for stats sequence
        setTrips([...userTrips].reverse());
      } catch (err) {
        console.error("Failed to load trips", err);
      }
    };
    
    loadTrips();

    // Check if we have latest analysis from navigation state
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

  // Prepare chart data with useMemo to prevent re-creation
  const chartData = useMemo(() => {
    return trips.slice(-7).map((trip, index) => ({
      id: `trip-${Date.now()}-${index}-${Math.random()}`,
      name: `Trip ${index + 1}`,
      score: trip.riskScore,
      date: new Date(trip.date).toLocaleDateString(),
    }));
  }, [trips]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 50) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "bg-green-100";
    if (score >= 50) return "bg-yellow-100";
    return "bg-red-100";
  };

  return (
    <div className="min-h-screen bg-gray-900 pb-20">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-b-3xl shadow-lg">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-2">Performance Stats</h1>
          <p className="text-indigo-100">Track your driving improvements</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {/* Latest Trip Analysis */}
        {latestAnalysis && (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <Award className="w-6 h-6 text-indigo-400" />
              <h2 className="font-bold text-white">Latest Trip Analysis</h2>
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div
                className={`${getScoreBg(
                  latestAnalysis.risk_score
                )} rounded-xl p-4 border ${
                  latestAnalysis.risk_score >= 80
                    ? "border-green-700"
                    : latestAnalysis.risk_score >= 50
                    ? "border-yellow-700"
                    : "border-red-700"
                }`}
              >
                <p className="text-sm text-gray-400 mb-1">Risk Score</p>
                <p
                  className={`text-3xl font-bold ${getScoreColor(
                    latestAnalysis.risk_score
                  )}`}
                >
                  {latestAnalysis.risk_score}
                </p>
              </div>

              <div className="bg-blue-900/30 border border-blue-700 rounded-xl p-4">
                <p className="text-sm text-gray-400 mb-1">Classification</p>
                <p className="text-lg font-bold text-blue-300">
                  {latestAnalysis.driver_type}
                </p>
              </div>
            </div>

            <div className="bg-indigo-900/30 border border-indigo-700 rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-400">Estimated Premium</p>
                  <p className="text-2xl font-bold text-indigo-300">
                    ${latestAnalysis.premium}/mo
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-indigo-400" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-medium text-white mb-2">Trip Details:</h3>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div className="bg-gray-700 border border-gray-600 rounded p-2">
                  <p className="text-gray-400">Avg Speed</p>
                  <p className="font-bold text-white">
                    {Math.round(latestAnalysis.features.average_speed)} km/h
                  </p>
                </div>
                <div className="bg-gray-700 border border-gray-600 rounded p-2">
                  <p className="text-gray-400">Max Speed</p>
                  <p className="font-bold text-white">
                    {Math.round(latestAnalysis.features.max_speed)} km/h
                  </p>
                </div>
                <div className="bg-red-900/30 border border-red-800 rounded p-2">
                  <p className="text-gray-400">Harsh Braking</p>
                  <p className="font-bold text-red-400">
                    {latestAnalysis.features.harsh_braking_count}
                  </p>
                </div>
                <div className="bg-yellow-900/30 border border-yellow-800 rounded p-2">
                  <p className="text-gray-400">Rapid Accel</p>
                  <p className="font-bold text-yellow-400">
                    {latestAnalysis.features.rapid_acceleration_count}
                  </p>
                </div>
                <div className="bg-orange-900/30 border border-orange-800 rounded p-2">
                  <p className="text-gray-400">Sharp Turns</p>
                  <p className="font-bold text-orange-400">
                    {latestAnalysis.features.sharp_turns}
                  </p>
                </div>
                <div className="bg-purple-900/30 border border-purple-800 rounded p-2">
                  <p className="text-gray-400">Overspeeding</p>
                  <p className="font-bold text-purple-400">
                    {latestAnalysis.features.overspeeding_events}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Overall Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-800 border border-gray-700 rounded-xl shadow p-4">
            <div className="flex items-center gap-3">
              <div className="bg-green-900 p-3 rounded-lg">
                <Target className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-gray-400 text-sm">Avg Score</p>
                <p className="text-2xl font-bold text-white">
                  {averageScore}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-gray-800 border border-gray-700 rounded-xl shadow p-4">
            <div className="flex items-center gap-3">
              <div
                className={`${
                  scoreImprovement >= 0 ? "bg-blue-900" : "bg-red-900"
                } p-3 rounded-lg`}
              >
                {scoreImprovement >= 0 ? (
                  <TrendingUp className="w-5 h-5 text-blue-400" />
                ) : (
                  <TrendingDown className="w-5 h-5 text-red-400" />
                )}
              </div>
              <div>
                <p className="text-gray-400 text-sm">Improvement</p>
                <p
                  className={`text-2xl font-bold ${
                    scoreImprovement >= 0 ? "text-blue-400" : "text-red-400"
                  }`}
                >
                  {scoreImprovement >= 0 ? "+" : ""}
                  {scoreImprovement}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Score Trend Chart */}
        {chartData.length > 0 && (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6 mb-6">
            <h2 className="font-bold text-white mb-4">Score Trend</h2>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
                <XAxis 
                  dataKey="name" 
                  stroke="#9ca3af"
                  fontSize={12}
                />
                <YAxis 
                  domain={[0, 100]} 
                  stroke="#9ca3af"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#1f2937', 
                    border: '1px solid #374151',
                    borderRadius: '8px',
                    color: '#fff'
                  }}
                />
                <Bar
                  dataKey="score"
                  fill="#6366f1"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Recommendations */}
        <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-6">
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="w-5 h-5 text-indigo-400" />
            <h2 className="font-bold text-white">Recommendations</h2>
          </div>

          {averageScore >= 80 ? (
            <div className="bg-green-900/30 border border-green-700 rounded-lg p-4">
              <p className="text-green-300 font-medium mb-2">
                Excellent Driving! 🎉
              </p>
              <p className="text-green-200 text-sm">
                You're maintaining safe driving habits. Keep up the great work to
                enjoy the lowest insurance premiums!
              </p>
            </div>
          ) : averageScore >= 50 ? (
            <div className="space-y-3">
              <div className="bg-yellow-900/30 border border-yellow-700 rounded-lg p-4">
                <p className="text-yellow-300 font-medium mb-2">
                  Good Progress! 👍
                </p>
                <p className="text-yellow-200 text-sm">
                  You're doing well, but there's room for improvement:
                </p>
              </div>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-yellow-400 mt-0.5">•</span>
                  <span>Reduce harsh braking by maintaining safe following distance</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-yellow-400 mt-0.5">•</span>
                  <span>Accelerate more gradually at traffic lights</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-yellow-400 mt-0.5">•</span>
                  <span>Plan turns in advance to avoid sharp steering</span>
                </li>
              </ul>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="bg-red-900/30 border border-red-700 rounded-lg p-4">
                <p className="text-red-300 font-medium mb-2">
                  Needs Improvement ⚠️
                </p>
                <p className="text-red-200 text-sm">
                  Focus on these areas to lower your premium:
                </p>
              </div>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-start gap-2">
                  <span className="text-red-400 mt-0.5">•</span>
                  <span>
                    <strong>Critical:</strong> Avoid harsh braking by anticipating traffic
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400 mt-0.5">•</span>
                  <span>
                    <strong>Important:</strong> Reduce rapid acceleration events
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-red-400 mt-0.5">•</span>
                  <span>
                    <strong>Key:</strong> Make smoother turns and lane changes
                  </span>
                </li>
              </ul>
            </div>
          )}
        </div>
      </div>

      <Navigation />
    </div>
  );
}