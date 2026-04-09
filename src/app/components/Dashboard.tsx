import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getCurrentUser, getUserStats, setCurrentUser, getUserTrips, Trip } from "../utils/api";
import { Navigation } from "./Navigation";
import {
  Car,
  DollarSign,
  Shield,
  MapPin,
  Zap,
  Smile,
  TrendingUp,
  Loader2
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

  return (
    <div className="min-h-screen bg-gray-900 pb-20">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-full">
              <Car className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-white">DriveAI</h1>
              <p className="text-sm text-gray-400">Welcome, {user?.name}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-400 hover:text-white font-medium"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-6 py-6">
        {/* Main Score Card */}
        <div className="bg-gradient-to-br from-indigo-600 to-purple-600 rounded-2xl p-6 mb-6 relative overflow-hidden">
          <div className="relative z-10">
            <p className="text-indigo-100 text-sm mb-2">Your Driving Score</p>
            <div className="flex items-end justify-between mb-6">
              <div className="flex items-baseline gap-2">
                <span className="text-5xl font-bold text-white flex items-center gap-2">
                  {isLoading ? <Loader2 className="w-8 h-8 animate-spin text-white/50" /> : (stats.averageRiskScore > 0 ? stats.averageRiskScore : "--")}
                </span>
                <span className="text-2xl text-indigo-200">/100</span>
              </div>
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <Shield className="w-8 h-8 text-white" />
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all duration-500"
                  style={{
                    width: `${stats.averageRiskScore > 0 ? stats.averageRiskScore : 0}%`,
                  }}
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                {stats.totalTrips > 0 ? (
                  <span
                    className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${
                      stats.driverType === "Safe Driver"
                        ? "bg-green-400 text-green-900"
                        : stats.driverType === "Moderate Driver"
                        ? "bg-yellow-400 text-yellow-900"
                        : "bg-red-400 text-red-900"
                    }`}
                  >
                    {stats.driverType}
                  </span>
                ) : (
                  <span className="inline-block px-3 py-1 rounded-full text-xs font-medium bg-yellow-400 text-yellow-900">
                    Moderate Driver
                  </span>
                )}
              </div>
              <p className="text-sm text-indigo-100">
                {stats.totalTrips} trips analyzed
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-700">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-indigo-900 p-2 rounded-lg">
                <DollarSign className="w-5 h-5 text-indigo-400" />
              </div>
              <p className="text-sm text-gray-400">Monthly Premium</p>
            </div>
            <p className="text-2xl font-bold text-white">
              ${stats.currentPremium}
            </p>
          </div>

          <div className="bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-700">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-green-900 p-2 rounded-lg">
                <MapPin className="w-5 h-5 text-green-400" />
              </div>
              <p className="text-sm text-gray-400">Distance</p>
            </div>
            <p className="text-2xl font-bold text-white">
              {Math.round(stats.totalDistance)} km
            </p>
          </div>

          <div className="bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-700">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-purple-900 p-2 rounded-lg">
                <Zap className="w-5 h-5 text-purple-400" />
              </div>
              <p className="text-sm text-gray-400">Total Trips</p>
            </div>
            <p className="text-2xl font-bold text-white">{stats.totalTrips}</p>
          </div>

          <div className="bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-700">
            <div className="flex items-center gap-3 mb-2">
              <div className="bg-yellow-900 p-2 rounded-lg">
                <Smile className="w-5 h-5 text-yellow-400" />
              </div>
              <p className="text-sm text-gray-400">Avg Score</p>
            </div>
            <p className="text-2xl font-bold text-white">
              {stats.averageRiskScore > 0 ? stats.averageRiskScore : "--"}
            </p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <button
            onClick={() => navigate("/drive")}
            className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 rounded-xl hover:shadow-lg transition-shadow flex flex-col items-center gap-2"
          >
            <Car className="w-6 h-6" />
            <div className="text-center">
              <p className="font-medium">Record Trip</p>
              <p className="text-xs text-indigo-100">Start driving analysis</p>
            </div>
          </button>

          <button
            onClick={() => navigate("/history")}
            className="bg-gray-800 border border-gray-700 text-white p-4 rounded-xl hover:shadow-lg transition-shadow flex flex-col items-center gap-2"
          >
            <TrendingUp className="w-6 h-6" />
            <div className="text-center">
              <p className="font-medium">View History</p>
              <p className="text-xs text-gray-400">See all trips</p>
            </div>
          </button>
        </div>

        {/* Recent Trips Section */}
        <div className="bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-white">Recent Trips</h2>
            <button
              onClick={() => navigate("/history")}
              className="text-sm text-indigo-400 font-medium hover:text-indigo-300"
            >
              View All
            </button>
          </div>

          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-8 h-8 animate-spin text-indigo-500" />
            </div>
          ) : recentTrips.length === 0 ? (
            <div className="text-center py-8">
              <div className="bg-gray-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="w-8 h-8 text-gray-500" />
              </div>
              <p className="font-medium text-white mb-2">No trips recorded yet</p>
              <p className="text-sm text-gray-400 mb-4">
                Start recording your first trip to see your driving score
              </p>
              <button
                onClick={() => navigate("/drive")}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
              >
                Record First Trip
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentTrips.map((trip) => (
                <div
                  key={trip.id}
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
                  className="flex items-center justify-between p-4 bg-gray-700/50 rounded-xl border border-gray-600 hover:border-indigo-500 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-3 rounded-lg ${
                      trip.riskScore >= 80 ? "bg-green-900/30 text-green-400" :
                      trip.riskScore >= 50 ? "bg-yellow-900/30 text-yellow-400" :
                      "bg-red-900/30 text-red-400"
                    }`}>
                      <Car className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-white font-medium">
                        {new Date(trip.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                      </p>
                      <p className="text-xs text-gray-400">
                        {Math.round(trip.distance)} km • {Math.round(trip.duration)} min
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${
                      trip.riskScore >= 80 ? "text-green-400" :
                      trip.riskScore >= 50 ? "text-yellow-400" :
                      "text-red-400"
                    }`}>
                      {trip.riskScore}
                    </p>
                    <p className="text-[10px] text-gray-500 uppercase tracking-wider">Score</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <Navigation />
    </div>
  );
}