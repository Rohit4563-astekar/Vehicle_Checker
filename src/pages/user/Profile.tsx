import { useEffect, useState } from "react";
import { User, Mail, Lock, LogOut, Save, Loader2, Eye, EyeOff, CheckCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import UserLayout from "@/components/layout/UserLayout";
import Toast from "@/components/dashboard/Toast";
import { useNavigate } from "react-router-dom";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [currentPwd, setCurrentPwd] = useState("");
  const [newPwd, setNewPwd] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setName(data.user?.user_metadata?.full_name || "");
      setEmail(data.user?.email || "");
    });
  }, []);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    const { error } = await supabase.auth.updateUser({ data: { full_name: name } });
    setSavingProfile(false);
    if (error) { setToast({ msg: error.message, type: "error" }); return; }
    setToast({ msg: "Profile updated!", type: "success" });
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd.length < 6) { setToast({ msg: "Password must be at least 6 characters.", type: "error" }); return; }
    setSavingPwd(true);
    const { error } = await supabase.auth.updateUser({ password: newPwd });
    setSavingPwd(false);
    if (error) { setToast({ msg: error.message, type: "error" }); return; }
    setToast({ msg: "Password changed successfully!", type: "success" });
    setCurrentPwd(""); setNewPwd("");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const initials = name ? name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2) : email.charAt(0).toUpperCase();

  return (
    <UserLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div className="max-w-4xl space-y-6 animate-fade-up">
        {/* Avatar */}
        <div className="flex items-center gap-4 p-5 rounded-2xl bg-white/5 border border-white/10">
          <div className="w-16 h-16 rounded-2xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center text-orange-400 font-bold text-xl">
            {initials}
          </div>
          <div>
            <p className="text-white font-semibold text-lg">{name || "User"}</p>
            <p className="text-white/50 text-sm">{email}</p>
            <p className="text-white/30 text-xs mt-0.5">Member since {user ? new Date(user.created_at).toLocaleDateString("en-IN", { month: "long", year: "numeric" }) : "—"}</p>
          </div>
        </div>

        {/* Edit Profile + Change Password side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Edit Profile */}
          <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
            <div className="p-5 border-b border-white/10 flex items-center gap-2">
              <User className="w-4 h-4 text-orange-400" />
              <h2 className="text-white font-semibold font-display">Edit Profile</h2>
            </div>
            <form onSubmit={handleSaveProfile} className="p-5 space-y-4">
              <div className="space-y-1.5">
                <label className="text-white/50 text-xs uppercase tracking-wider">Full Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name"
                  className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50 placeholder:text-white/20" />
              </div>
              <div className="space-y-1.5">
                <label className="text-white/50 text-xs uppercase tracking-wider">Email</label>
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-white/5 border border-white/10">
                  <Mail className="w-4 h-4 text-white/30" />
                  <span className="text-white/50 text-sm">{email}</span>
                </div>
              </div>
              <button type="submit" disabled={savingProfile} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors disabled:opacity-70">
                {savingProfile ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Changes</>}
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
            <div className="p-5 border-b border-white/10 flex items-center gap-2">
              <Lock className="w-4 h-4 text-orange-400" />
              <h2 className="text-white font-semibold font-display">Change Password</h2>
            </div>
            <form onSubmit={handleChangePassword} className="p-5 space-y-4">
              {[
                { label: "Current Password", value: currentPwd, set: setCurrentPwd, show: showCurrent, toggle: () => setShowCurrent(!showCurrent) },
                { label: "New Password",     value: newPwd,     set: setNewPwd,     show: showNew,     toggle: () => setShowNew(!showNew) },
              ].map(({ label, value, set, show, toggle }) => (
                <div key={label} className="space-y-1.5">
                  <label className="text-white/50 text-xs uppercase tracking-wider">{label}</label>
                  <div className="relative">
                    <input type={show ? "text" : "password"} value={value} onChange={(e) => set(e.target.value)} placeholder="••••••••" required
                      className="w-full px-4 py-3 pr-11 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50 placeholder:text-white/20" />
                    <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                      {show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              ))}
              <button type="submit" disabled={savingPwd} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors disabled:opacity-70">
                {savingPwd ? <><Loader2 className="w-4 h-4 animate-spin" /> Updating...</> : <><CheckCircle className="w-4 h-4" /> Update Password</>}
              </button>
            </form>
          </div>
        </div>

        {/* Logout */}
        <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 font-semibold text-sm transition-colors">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </UserLayout>
  );
};

export default Profile;
