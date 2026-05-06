import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Loader2, CheckCircle, ArrowLeft, Mail } from "lucide-react";
import { supabase } from "@/lib/supabase";
import heroBg from "@/assets/hero-bg.jpg";

const ForgotPassword = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });

    setLoading(false);
    if (err) {
      setError(err.message);
      return;
    }
    setSent(true);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center overflow-hidden">
      <img src={heroBg} alt="" className="absolute inset-0 w-full h-full object-cover" />
      <div className="absolute inset-0 bg-gradient-to-br from-black/70 via-[hsl(220,85%,8%)]/80 to-black/70 backdrop-blur-[2px]" />
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: "1s" }} />

      <div className="relative z-10 w-full max-w-md mx-4 animate-fade-up">
        <div className="rounded-2xl border border-white/10 p-8 shadow-2xl"
          style={{ background: "rgba(10, 20, 50, 0.65)", backdropFilter: "blur(24px)" }}>

          {/* Logo */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-orange-400 flex items-center justify-center mb-3 shadow-lg shadow-orange-500/30">
              <Search className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white font-display">Forgot Password</h1>
            <p className="text-white/50 text-sm mt-1 text-center">
              {sent ? "Check your inbox" : "Enter your email to receive a reset link"}
            </p>
          </div>

          {sent ? (
            <div className="flex flex-col items-center gap-4 py-4">
              <div className="w-16 h-16 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-400" />
              </div>
              <p className="text-white text-center text-sm">
                A password reset link has been sent to <span className="text-orange-400 font-medium">{email}</span>. Check your inbox and follow the instructions.
              </p>
              <Link to="/login"
                className="mt-2 flex items-center gap-2 text-orange-400 hover:text-orange-300 text-sm font-medium transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Login
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-white/60 text-xs font-medium uppercase tracking-wider">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 text-sm outline-none transition-all focus:border-orange-500/60 focus:ring-2 focus:ring-orange-500/20"
                  />
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                  <span className="w-1.5 h-1.5 bg-red-400 rounded-full shrink-0" />
                  {error}
                </div>
              )}

              <button type="submit" disabled={loading}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-orange-500 to-orange-400 text-white font-semibold text-sm transition-all hover:from-orange-600 hover:to-orange-500 hover:shadow-lg hover:shadow-orange-500/30 disabled:opacity-70 flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</> : "Send Reset Link"}
              </button>

              <Link to="/login"
                className="flex items-center justify-center gap-2 text-white/40 hover:text-white/70 text-sm transition-colors">
                <ArrowLeft className="w-4 h-4" /> Back to Login
              </Link>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ForgotPassword;
