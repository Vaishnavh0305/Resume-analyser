import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getCurrentUser, getUserStats, setCurrentUser } from "../utils/api";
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

  useEffect(() => {
    const user = getCurrentUser();
    if (!user) {
      navigate("/");
      return;
    }

    const fetchStats = async () => {
      try {
        setIsLoading(true);
        const userStats = await getUserStats(user.id);
        setStats(userStats);
      } catch (err) {
        console.error("Failed to load stats", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchStats();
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

          {stats.totalTrips === 0 ? (
            <div className="text-center py-8">
              <div className="bg-gray-700 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg
                  className="w-8 h-8 text-gray-500"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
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
            <div className="text-center py-4 text-gray-400">
              <p>View your trip history for detailed analysis</p>
            </div>
          )}
        </div>
      </div>

      <Navigation />
    </div>
  );
}