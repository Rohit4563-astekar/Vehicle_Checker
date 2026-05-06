import { useEffect, useState } from "react";
import { User, Lock, LogOut, Save, Loader2, Eye, EyeOff, CheckCircle } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useNavigate } from "react-router-dom";
import AdminLayout from "@/components/admin/AdminLayout";
import Toast from "@/components/dashboard/Toast";

const AdminSettings = () => {
  const navigate = useNavigate();
  const [name, setName] = useState("Administrator");
  const [email, setEmail] = useState("admin@gmail.com");
  const [newPwd, setNewPwd] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPwd, setSavingPwd] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (data.user) {
        setEmail(data.user.email || "");
        setName(data.user.user_metadata?.full_name || "Administrator");
      }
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

  const handleChangePwd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPwd.length < 6) { setToast({ msg: "Password must be at least 6 characters.", type: "error" }); return; }
    setSavingPwd(true);
    const { error } = await supabase.auth.updateUser({ password: newPwd });
    setSavingPwd(false);
    if (error) { setToast({ msg: error.message, type: "error" }); return; }
    setToast({ msg: "Password changed!", type: "success" });
    setNewPwd("");
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  return (
    <AdminLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div className="max-w-xl space-y-6 animate-fade-up">
        {/* Avatar */}
        <div className="flex items-center gap-4 p-5 rounded-2xl bg-orange-500/10 border border-orange-500/20">
          <div className="w-16 h-16 rounded-2xl bg-orange-500/30 border border-orange-500/40 flex items-center justify-center text-orange-400 font-bold text-2xl">A</div>
          <div>
            <p className="text-white font-semibold text-lg">{name}</p>
            <p className="text-white/50 text-sm">{email}</p>
            <span className="text-xs bg-orange-500/20 text-orange-400 border border-orange-500/30 px-2.5 py-0.5 rounded-full font-semibold mt-1 inline-block">Administrator</span>
          </div>
        </div>

        {/* Edit Profile */}
        <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
          <div className="p-5 border-b border-white/10 flex items-center gap-2">
            <User className="w-4 h-4 text-orange-400" />
            <h2 className="text-white font-semibold font-display">Edit Profile</h2>
          </div>
          <form onSubmit={handleSaveProfile} className="p-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-white/50 text-xs uppercase tracking-wider">Display Name</label>
              <input value={name} onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50" />
            </div>
            <div className="space-y-1.5">
              <label className="text-white/50 text-xs uppercase tracking-wider">Email</label>
              <div className="px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white/50 text-sm">{email}</div>
            </div>
            <button type="submit" disabled={savingProfile} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors disabled:opacity-70">
              {savingProfile ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save</>}
            </button>
          </form>
        </div>

        {/* Change Password */}
        <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
          <div className="p-5 border-b border-white/10 flex items-center gap-2">
            <Lock className="w-4 h-4 text-orange-400" />
            <h2 className="text-white font-semibold font-display">Change Password</h2>
          </div>
          <form onSubmit={handleChangePwd} className="p-5 space-y-4">
            <div className="space-y-1.5">
              <label className="text-white/50 text-xs uppercase tracking-wider">New Password</label>
              <div className="relative">
                <input type={showPwd ? "text" : "password"} value={newPwd} onChange={(e) => setNewPwd(e.target.value)} placeholder="Min. 6 characters" required
                  className="w-full px-4 py-3 pr-11 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50 placeholder:text-white/20" />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/70 transition-colors">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={savingPwd} className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors disabled:opacity-70">
              {savingPwd ? <><Loader2 className="w-4 h-4 animate-spin" /> Updating...</> : <><CheckCircle className="w-4 h-4" /> Update Password</>}
            </button>
          </form>
        </div>

        <button onClick={handleLogout} className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 font-semibold text-sm transition-colors">
          <LogOut className="w-4 h-4" /> Logout
        </button>
      </div>
    </AdminLayout>
  );
};

export default AdminSettings;
