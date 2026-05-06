import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Search, Loader2, CheckCircle, Check, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import heroBg from "@/assets/hero-bg.jpg";

const rules = [
  { label: "At least 8 characters",         test: (p: string) => p.length >= 8 },
  { label: "One uppercase letter (A–Z)",     test: (p: string) => /[A-Z]/.test(p) },
  { label: "One lowercase letter (a–z)",     test: (p: string) => /[a-z]/.test(p) },
  { label: "One number (0–9)",               test: (p: string) => /\d/.test(p) },
  { label: "One special character (!@#…)",   test: (p: string) => /[^A-Za-z0-9]/.test(p) },
];

const getStrength = (p: string) => {
  const passed = rules.filter((r) => r.test(p)).length;
  if (!p) return null;
  if (passed <= 2) return { label: "Weak",   color: "bg-red-500",    text: "text-red-400",    width: "w-1/4" };
  if (passed === 3) return { label: "Fair",   color: "bg-yellow-500", text: "text-yellow-400", width: "w-2/4" };
  if (passed === 4) return { label: "Good",   color: "bg-blue-500",   text: "text-blue-400",   width: "w-3/4" };
  return               { label: "Strong", color: "bg-green-500",  text: "text-green-400",  width: "w-full" };
};

const Signup = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");
  const [touched, setTouched] = useState(false);

  const strength = getStrength(password);
  const allRulesPassed = rules.every((r) => r.test(password));

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setTouched(true);

    if (!allRulesPassed) { setError("Please meet all password requirements."); return; }
    if (password !== confirm) { setError("Passwords do not match."); return; }

    setLoading(true);
    const { data, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    setLoading(false);

    if (authError) { setError(authError.message); return; }

    if (data.user) {
      await supabase.from("profiles").upsert({ id: data.user.id, full_name: name, email });
    }

    setSuccess(true);
    setTimeout(() => navigate("/login"), 2000);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden py-8">
      {/* Background */}
      <img src={heroBg} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-[hsl(220,85%,8%)]/80 to-black/70 backdrop-blur-[2px]" />

      {/* Orbs */}
      <div className="absolute top-1/3 right-1/4 w-80 h-80 bg-orange-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/3 left-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1.2s" }} />

      {/* Success toast */}
      {success && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl bg-green-500/20 border border-green-500/40 backdrop-blur-xl text-green-300 text-sm font-medium shadow-xl animate-fade-up">
          <CheckCircle className="w-5 h-5 text-green-400" />
          Account created! Redirecting to login...
        </div>
      )}

      {/* Card */}
      <div className="relative z-10 w-full max-w-md mx-4 animate-fade-up">
        <div
          className="rounded-2xl border border-white/10 p-8 shadow-2xl"
          style={{ background: "rgba(10, 20, 50, 0.65)", backdropFilter: "blur(24px)" }}
        >
          {/* Logo */}
          <div className="flex flex-col items-center mb-7">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-400 flex items-center justify-center mb-3 shadow-lg shadow-orange-500/30">
              <Search className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white font-display">Create Account</h1>
            <p className="text-white/50 text-sm mt-1">Start tracking vehicles in seconds</p>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            {/* Name */}
            <div className="space-y-1.5">
              <label className="text-white/60 text-xs font-medium uppercase tracking-wider">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Rahul Sharma"
                required
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 text-sm outline-none transition-all duration-200 focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20"
              />
            </div>

            {/* Email */}
            <div className="space-y-1.5">
              <label className="text-white/60 text-xs font-medium uppercase tracking-wider">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 text-sm outline-none transition-all duration-200 focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20"
              />
            </div>

            {/* Password */}
            <div className="space-y-1.5">
              <label className="text-white/60 text-xs font-medium uppercase tracking-wider">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setTouched(true); }}
                  placeholder="Min. 8 characters"
                  required
                  className="w-full px-4 py-3 pr-11 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 text-sm outline-none transition-all duration-200 focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20"
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {/* Strength bar */}
              {strength && (
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex gap-1 flex-1">
                      {["w-1/4","w-2/4","w-3/4","w-full"].map((_, i) => {
                        const filled = ["Weak","Fair","Good","Strong"].indexOf(strength.label) >= i;
                        return <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${filled ? strength.color : "bg-white/10"}`} />;
                      })}
                    </div>
                    <span className={`text-xs ml-3 font-medium ${strength.text}`}>{strength.label}</span>
                  </div>
                  {/* Rules checklist */}
                  {touched && (
                    <div className="grid grid-cols-1 gap-1 pt-1">
                      {rules.map((r) => {
                        const ok = r.test(password);
                        return (
                          <div key={r.label} className={`flex items-center gap-1.5 text-xs transition-colors ${ok ? "text-green-400" : "text-white/30"}`}>
                            {ok ? <Check className="w-3 h-3 shrink-0" /> : <X className="w-3 h-3 shrink-0" />}
                            {r.label}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Confirm Password */}
            <div className="space-y-1.5">
              <label className="text-white/60 text-xs font-medium uppercase tracking-wider">Confirm Password</label>
              <div className="relative">
                <input
                  type={showConfirm ? "text" : "password"}
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                  placeholder="••••••••"
                  required
                  className={`w-full px-4 py-3 pr-11 rounded-xl bg-white/5 border text-white placeholder:text-white/25 text-sm outline-none transition-all duration-200 focus:ring-2 focus:ring-orange-500/20 ${
                    confirm && confirm !== password ? "border-red-500/50 focus:border-red-500/60" : "border-white/10 focus:border-orange-500/60"
                  }`}
                />
                <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {confirm && confirm !== password && (
                <p className="text-red-400 text-xs flex items-center gap-1"><X className="w-3 h-3" /> Passwords do not match</p>
              )}
              {confirm && confirm === password && (
                <p className="text-green-400 text-xs flex items-center gap-1"><Check className="w-3 h-3" /> Passwords match</p>
              )}
            </div>

            {/* Error */}
            {error && (
              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                <span className="w-1.5 h-1.5 bg-red-400 rounded-full shrink-0" />
                {error}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || success}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-400 text-white font-semibold text-sm transition-all duration-200 hover:from-orange-600 hover:to-orange-500 hover:shadow-lg hover:shadow-orange-500/30 hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Creating account...</>
              ) : success ? (
                <><CheckCircle className="w-4 h-4" /> Account Created!</>
              ) : (
                "Create Account"
              )}
            </button>
          </form>

          <p className="text-center text-white/40 text-sm mt-6">
            Already have an account?{" "}
            <Link to="/login" className="text-orange-400 hover:text-orange-300 font-medium transition-colors">
              Login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;
