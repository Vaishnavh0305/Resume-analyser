import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getCurrentUser, getUserTrips, Trip } from "../utils/api";
import { Navigation } from "./Navigation";
import {
  Calendar,
  Clock,
  MapPin,
  TrendingUp,
  ChevronRight,
  Award,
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
        setTrips(userTrips); // Backend already sorts DESC
      } catch (err) {
        console.error("Failed to load trips", err);
      }
    };

    loadTrips();
  }, [navigate]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-400";
    if (score >= 50) return "text-yellow-400";
    return "text-red-400";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "bg-green-900/30 border-green-700";
    if (score >= 50) return "bg-yellow-900/30 border-yellow-700";
    return "bg-red-900/30 border-red-700";
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="min-h-screen bg-gray-900 pb-20">
      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 rounded-b-3xl shadow-lg">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-2xl font-bold mb-2">Trip History</h1>
          <p className="text-indigo-100">Review your past driving sessions</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6">
        {trips.length === 0 ? (
          <div className="bg-gray-800 border border-gray-700 rounded-2xl shadow-lg p-12 text-center">
            <div className="bg-gray-700 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4">
              <MapPin className="w-10 h-10 text-gray-500" />
            </div>
            <h2 className="text-xl font-bold text-white mb-2">
              No trips yet
            </h2>
            <p className="text-gray-400 mb-6">
              Start recording your drives to see your history
            </p>
            <button
              onClick={() => navigate("/drive")}
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
            >
              Start First Trip
            </button>
          </div>
        ) : (
          <>
            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-gray-800 border border-gray-700 rounded-xl shadow p-4">
                <div className="text-center">
                  <p className="text-gray-400 text-sm mb-1">Total Trips</p>
                  <p className="text-2xl font-bold text-white">
                    {trips.length}
                  </p>
                </div>
              </div>

              <div className="bg-gray-800 border border-gray-700 rounded-xl shadow p-4">
                <div className="text-center">
                  <p className="text-gray-400 text-sm mb-1">Total Distance</p>
                  <p className="text-2xl font-bold text-white">
                    {Math.round(
                      trips.reduce((sum, trip) => sum + trip.distance, 0)
                    )}
                  </p>
                  <p className="text-xs text-gray-500">km</p>
                </div>
              </div>

              <div className="bg-gray-800 border border-gray-700 rounded-xl shadow p-4">
                <div className="text-center">
                  <p className="text-gray-400 text-sm mb-1">Avg Score</p>
                  <p className="text-2xl font-bold text-white">
                    {Math.round(
                      trips.reduce((sum, trip) => sum + trip.riskScore, 0) /
                        trips.length
                    )}
                  </p>
                </div>
              </div>
            </div>

            {/* Trip List */}
            <div className="space-y-4">
              {trips.map((trip) => (
                <div
                  key={trip.id}
                  className="bg-gray-800 border border-gray-700 rounded-xl shadow-lg p-5 hover:border-indigo-600 transition-colors cursor-pointer"
                  onClick={() => navigate("/stats")}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-400">
                          {formatDate(trip.date)}
                        </span>
                        <span className="text-gray-600">•</span>
                        <Clock className="w-4 h-4 text-gray-500" />
                        <span className="text-sm text-gray-400">
                          {formatTime(trip.date)}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400">
                        Duration: {Math.round(trip.duration)} min • Distance:{" "}
                        {Math.round(trip.distance)} km
                      </p>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-600 flex-shrink-0" />
                  </div>

                  <div className="flex items-center gap-4">
                    <div
                      className={`${getScoreBg(
                        trip.riskScore
                      )} border rounded-lg px-4 py-3 flex-shrink-0`}
                    >
                      <p className="text-xs text-gray-400 mb-1">Score</p>
                      <p
                        className={`text-2xl font-bold ${getScoreColor(
                          trip.riskScore
                        )}`}
                      >
                        {trip.riskScore}
                      </p>
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <Award
                          className={`w-5 h-5 ${
                            trip.driverType === "Safe Driver"
                              ? "text-green-400"
                              : trip.driverType === "Moderate Driver"
                              ? "text-yellow-400"
                              : "text-red-400"
                          }`}
                        />
                        <span className="font-medium text-white">
                          {trip.driverType}
                        </span>
                      </div>
                      <p className="text-sm text-gray-400">
                        Premium: ${trip.premium}/mo
                      </p>
                    </div>
                  </div>

                  {/* Event Summary */}
                  <div className="mt-4 pt-4 border-t border-gray-700">
                    <div className="grid grid-cols-3 gap-2 text-xs">
                      <div className="bg-red-900/30 border border-red-800 rounded px-2 py-1.5 text-center">
                        <p className="text-red-400 font-bold">
                          {trip.features.harsh_braking_count}
                        </p>
                        <p className="text-gray-400">Harsh Braking</p>
                      </div>
                      <div className="bg-yellow-900/30 border border-yellow-800 rounded px-2 py-1.5 text-center">
                        <p className="text-yellow-400 font-bold">
                          {trip.features.rapid_acceleration_count}
                        </p>
                        <p className="text-gray-400">Rapid Accel</p>
                      </div>
                      <div className="bg-orange-900/30 border border-orange-800 rounded px-2 py-1.5 text-center">
                        <p className="text-orange-400 font-bold">
                          {trip.features.sharp_turns}
                        </p>
                        <p className="text-gray-400">Sharp Turns</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <Navigation />
    </div>
  );
}