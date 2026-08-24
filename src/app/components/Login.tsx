import { useState } from "react";
import { useNavigate } from "react-router";
import { registerUser, loginUser, setCurrentUser } from "../utils/api";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Car, 
  Loader2, 
  Shield, 
  Zap, 
  Activity, 
  Lock, 
  Mail, 
  User as UserIcon,
  ArrowRight
} from "lucide-react";

export function Login() {
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    name: "",
  });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      let user;
      if (isLogin) {
        user = await loginUser(formData.email, formData.password);
      } else {
        user = await registerUser(formData.email, formData.password, formData.name);
      }
      
      setCurrentUser(user);
      navigate("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-6 overflow-hidden bg-[#020205]">
      {/* Dynamic Background Elements */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-600/10 blur-[120px] rounded-full" />
      </div>

      {/* Mock Telemetry Feed (Visual Only) */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none select-none overflow-hidden hidden md:block">
        <div className="flex flex-wrap gap-10 p-10 font-mono text-xs">
          {Array.from({ length: 50 }).map((_, i) => (
            <div key={i} className="flex flex-col gap-1">
              <span>LAT: {37.77 + Math.random()}</span>
              <span>LNG: {-122.41 + Math.random()}</span>
              <span>SPD: {Math.floor(Math.random() * 100)} KM/H</span>
              <span>ACC: {(Math.random() * 5).toFixed(2)} G</span>
            </div>
          ))}
        </div>
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Logo Section */}
        <div className="flex flex-col items-center mb-10">
          <motion.div 
            initial={{ rotate: -20, scale: 0.8 }}
            animate={{ rotate: 0, scale: 1 }}
            className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-4 glow-primary"
          >
            <Car className="w-8 h-8 text-white fill-white/20" />
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="text-4xl font-black text-white tracking-tighter"
          >
            VANGUARD
          </motion.h1>
          <motion.div 
            initial={{ width: 0 }}
            animate={{ width: 40 }}
            transition={{ delay: 0.4 }}
            className="h-1 bg-blue-500 my-2 rounded-full"
          />
          <p className="text-[10px] font-black text-blue-500 uppercase tracking-[0.4em] text-center">
            AI-Driven Risk Telemetry
          </p>
        </div>

        {/* Form Card */}
        <div className="glass-card rounded-[2.5rem] p-8 border border-white/5 relative overflow-hidden">
          <div className="flex gap-2 mb-8 bg-white/5 p-1 rounded-2xl">
            <button
              onClick={() => setIsLogin(true)}
              className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                isLogin ? "bg-blue-600 text-white shadow-lg" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsLogin(false)}
              className={`flex-1 py-3 rounded-xl font-black text-xs uppercase tracking-widest transition-all ${
                !isLogin ? "bg-blue-600 text-white shadow-lg" : "text-gray-500 hover:text-gray-300"
              }`}
            >
              Enroll
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <AnimatePresence mode="wait">
              {!isLogin && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                >
                  <InputField 
                    icon={<UserIcon className="w-4 h-4" />}
                    label="Operations Agent Name"
                    type="text"
                    value={formData.name}
                    onChange={(val) => setFormData({ ...formData, name: val })}
                    required={!isLogin}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            <InputField 
              icon={<Mail className="w-4 h-4" />}
              label="Secure Identifier (Email)"
              type="email"
              value={formData.email}
              onChange={(val) => setFormData({ ...formData, email: val })}
              required
            />

            <InputField 
              icon={<Lock className="w-4 h-4" />}
              label="Access Protocol (Password)"
              type="password"
              value={formData.password}
              onChange={(val) => setFormData({ ...formData, password: val })}
              required
            />

            {error && (
              <motion.div 
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-2xl text-[10px] font-black uppercase tracking-wider"
              >
                Access Denied: {error}
              </motion.div>
            )}

            <motion.button
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 text-white flex items-center justify-center gap-3 py-5 rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-blue-500 transition-all glow-primary disabled:opacity-50"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <>
                  {isLogin ? "Establish Uplink" : "Initialize Account"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </motion.button>
          </form>

          <p className="mt-8 text-center text-[10px] font-bold text-gray-600 uppercase tracking-widest leading-loose">
            Security Notice: Telemetry data collection <br />
            is subject to protocol v2.4 encryption.
          </p>
        </div>
      </motion.div>
    </div>
  );
}

function InputField({ icon, label, type, value, onChange, required }: any) {
  return (
    <div className="space-y-2">
      <label className="text-[10px] font-black text-gray-500 uppercase tracking-widest ml-1">
        {label}
      </label>
      <div className="relative group">
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-600 group-focus-within:text-blue-500 transition-colors">
          {icon}
        </div>
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full pl-12 pr-4 py-4 bg-white/5 border border-white/5 text-white rounded-2xl focus:border-blue-500/50 focus:bg-white/10 outline-none transition-all font-bold text-sm"
          required={required}
        />
      </div>
    </div>
  );
}