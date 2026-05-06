import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Search, Loader2, CheckCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import heroBg from "@/assets/hero-bg.jpg";

const Login = () => {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [role, setRole] = useState<"user" | "admin">("user");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [greeting, setGreeting] = useState("");

  // Auto-fill remembered email
  useEffect(() => {
    const saved = localStorage.getItem("vc_remember_email");
    if (saved) { setEmail(saved); setRememberMe(true); }
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Block admin login if wrong email
    if (role === "admin" && email !== "admin@gmail.com") {
      setError("Invalid admin credentials.");
      return;
    }

    // Block admin email from user tab
    if (role === "user" && email === "admin@gmail.com") {
      setError("Use the Admin tab to login as administrator.");
      return;
    }

    setLoading(true);

    const { data, error: authError } = await supabase.auth.signInWithPassword({ email, password });

    if (authError) {
      setLoading(false);
      setError(authError.message);
      return;
    }

    if (rememberMe) localStorage.setItem("vc_remember_email", email);
    else localStorage.removeItem("vc_remember_email");

    const name = data.user?.user_metadata?.full_name?.split(" ")[0] || "there";
    setGreeting(role === "admin" ? `Welcome, Admin!` : `Welcome back, ${name}!`);
    setLoading(false);
    setSuccess(true);

    const isAdmin = role === "admin" || data.user?.email === "admin@gmail.com";
    setTimeout(() => navigate(isAdmin ? "/admin" : "/dashboard"), 1800);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background */}
      <img src={heroBg} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-[hsl(220,85%,8%)]/80 to-black/70 backdrop-blur-[2px]" />

      {/* Animated orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />

      {/* Success toast */}
      {success && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl bg-green-500/20 border border-green-500/40 backdrop-blur-xl text-green-300 text-sm font-medium shadow-xl animate-fade-up">
          <CheckCircle className="w-5 h-5 text-green-400" />
          {greeting || "Login Successful! Redirecting..."}
        </div>
      )}

      {/* Card */}
      <div className="relative z-10 w-full max-w-md mx-4 animate-fade-up">
        <div
          className="rounded-2xl border border-white/10 p-8 shadow-2xl"
          style={{ background: "rgba(10, 20, 50, 0.65)", backdropFilter: "blur(24px)" }}
        >
          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-400 flex items-center justify-center mb-3 shadow-lg shadow-orange-500/30">
              <Search className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white font-display">Welcome Back</h1>
            <p className="text-white/50 text-sm mt-1">Login to track your vehicle instantly</p>
          </div>

          {/* Role toggle */}
          <div className="flex rounded-xl bg-white/5 border border-white/10 p-1 mb-6">
            {(["user", "admin"] as const).map((r) => (
              <button
                key={r}
                onClick={() => {
                  setRole(r);
                  setError("");
                  if (r === "admin") { setEmail("admin@gmail.com"); setPassword("admin123"); }
                  else { setEmail(""); setPassword(""); }
                }}
                className={`flex-1 py-2 rounded-lg text-sm font-semibold capitalize transition-all duration-200 ${
                  role === r
                    ? "bg-orange-500 text-white shadow-md shadow-orange-500/30"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                {r === "admin" ? "👤 Admin" : "🚗 User"}
              </button>
            ))}
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-white/60 text-xs font-medium uppercase tracking-wider">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 text-sm outline-none transition-all duration-200 focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20 focus:bg-white/8"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-white/60 text-xs font-medium uppercase tracking-wider">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  className="w-full px-4 py-3 pr-11 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 text-sm outline-none transition-all duration-200 focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20 focus:bg-white/8"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* Remember + Forgot */}
            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer group">
                <div
                  onClick={() => setRememberMe(!rememberMe)}
                  className={`w-4 h-4 rounded border transition-all duration-200 flex items-center justify-center cursor-pointer ${
                    rememberMe ? "bg-orange-500 border-orange-500" : "border-white/20 bg-white/5"
                  }`}
                >
                  {rememberMe && <span className="text-white text-[10px] font-bold">✓</span>}
                </div>
                <span className="text-white/50 text-xs group-hover:text-white/70 transition-colors">Remember me</span>
              </label>
              {role === "user" && (
                <Link to="/forgot-password" className="text-xs text-orange-400 hover:text-orange-300 transition-colors">
                  Forgot password?
                </Link>
              )}
            </div>
            {error && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                <span className="w-1.5 h-1.5 bg-red-400 rounded-full shrink-0" />
                {error}
              </div>
            )}

            {/* Sign In button */}
            <button
              type="submit"
              disabled={loading || success}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-400 text-white font-semibold text-sm transition-all duration-200 hover:from-orange-600 hover:to-orange-500 hover:shadow-lg hover:shadow-orange-500/30 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</>
              ) : success ? (
                <><CheckCircle className="w-4 h-4" /> Success!</>
              ) : (
                "Sign In"
              )}
            </button>

          </form>

          {/* Footer */}
          <p className="text-center text-white/40 text-sm mt-6">
            Don't have an account?{" "}
            <Link to="/signup" className="text-orange-400 hover:text-orange-300 font-medium transition-colors">
              Register
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
