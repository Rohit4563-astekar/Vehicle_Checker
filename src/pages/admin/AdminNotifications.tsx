import { useEffect, useState } from "react";
import { Bell, Send, Loader2, CheckCheck, CreditCard, Shield, AlertTriangle, Zap, Info, Users, Search, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import AdminLayout from "@/components/admin/AdminLayout";
import Toast from "@/components/dashboard/Toast";

const TYPE_ICONS: Record<string, any> = {
  "New Fine": CreditCard,
  "Insurance Expiry": Shield,
  "PUC Expired": AlertTriangle,
  "Overspeed": Zap,
  "System Alert": Info,
  "Custom": Bell,
};

const COLOR_CLASSES: Record<string, string> = {
  red:    "bg-red-500/10 border-red-500/20 text-red-400",
  yellow: "bg-yellow-500/10 border-yellow-500/20 text-yellow-400",
  green:  "bg-green-500/10 border-green-500/20 text-green-400",
};

const BADGE: Record<string, string> = {
  red:    "bg-red-500/20 text-red-400 border-red-500/20",
  yellow: "bg-yellow-500/20 text-yellow-400 border-yellow-500/20",
  green:  "bg-green-500/20 text-green-400 border-green-500/20",
};

const AdminNotifications = () => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [users, setUsers]                 = useState<any[]>([]);
  const [loading, setLoading]             = useState(true);
  const [sending, setSending]             = useState(false);
  const [deleting, setDeleting]           = useState<string | null>(null);
  const [toast, setToast]                 = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [search, setSearch]               = useState("");
  const [filterType, setFilterType]       = useState("all");
  const [tab, setTab]                     = useState<"feed" | "send">("feed");

  const [form, setForm] = useState({
    type: "System Alert",
    message: "",
    color: "yellow",
    target: "all",   // "all" | specific user_id
  });

  const load = async () => {
    const [notifRes, userRes] = await Promise.all([
      supabase.from("notifications").select("*, profiles(full_name, email)").order("created_at", { ascending: false }).limit(100),
      supabase.from("profiles").select("id, full_name, email").order("full_name"),
    ]);
    setNotifications(notifRes.data || []);
    setUsers(userRes.data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // Real-time updates
    const channel = supabase.channel("notif-admin")
      .on("postgres_changes", { event: "*", schema: "public", table: "notifications" }, load)
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.message.trim()) return;
    setSending(true);

    let targets: string[] = [];
    if (form.target === "all") {
      const { data } = await supabase.from("profiles").select("id");
      targets = (data || []).map((u: any) => u.id);
    } else {
      targets = [form.target];
    }

    if (targets.length === 0) {
      setSending(false);
      setToast({ msg: "No users found to notify.", type: "error" });
      return;
    }

    const rows = targets.map((uid) => ({
      user_id: uid,
      type: form.type,
      message: form.message,
      color: form.color,
      read: false,
    }));

    const { error } = await supabase.from("notifications").insert(rows);
    setSending(false);
    if (error) { setToast({ msg: error.message, type: "error" }); return; }
    setToast({ msg: `Notification sent to ${targets.length} user(s)!`, type: "success" });
    setForm({ ...form, message: "", target: "all" });
    setTab("feed");
    load();
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    await supabase.from("notifications").delete().eq("id", id);
    setDeleting(null);
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  const handleDeleteAll = async () => {
    if (!confirm("Delete all notifications? This cannot be undone.")) return;
    await supabase.from("notifications").delete().neq("id", "00000000-0000-0000-0000-000000000000");
    setNotifications([]);
    setToast({ msg: "All notifications cleared.", type: "success" });
  };

  // Stats
  const total   = notifications.length;
  const unread  = notifications.filter((n) => !n.read).length;
  const fines   = notifications.filter((n) => n.type === "New Fine").length;
  const alerts  = notifications.filter((n) => n.color === "red").length;

  // Filter
  const types = ["all", ...Array.from(new Set(notifications.map((n) => n.type)))];
  const filtered = notifications.filter((n) => {
    const matchType = filterType === "all" || n.type === filterType;
    const matchSearch = !search ||
      (n.message || "").toLowerCase().includes(search.toLowerCase()) ||
      (n.profiles?.full_name || "").toLowerCase().includes(search.toLowerCase()) ||
      (n.profiles?.email || "").toLowerCase().includes(search.toLowerCase());
    return matchType && matchSearch;
  });

  return (
    <AdminLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="space-y-5 animate-fade-up">
        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            ["Total Sent", total,  "text-white"],
            ["Unread",     unread, "text-orange-400"],
            ["Challans",   fines,  "text-red-400"],
            ["Critical",   alerts, "text-yellow-400"],
          ].map(([label, val, color]) => (
            <div key={label as string} className="p-4 rounded-2xl bg-white/5 border border-white/10 text-center">
              <p className="text-white/40 text-xs uppercase tracking-wider">{label}</p>
              <p className={`text-2xl font-bold font-display mt-1 ${color}`}>{val as number}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          {(["feed", "send"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border transition-colors capitalize ${tab === t ? "bg-orange-500/20 border-orange-500/30 text-orange-400" : "bg-white/5 border-white/10 text-white/50 hover:text-white"}`}>
              {t === "feed" ? <Bell className="w-4 h-4" /> : <Send className="w-4 h-4" />}
              {t === "feed" ? "Notification Feed" : "Send Notification"}
            </button>
          ))}
        </div>

        {tab === "send" ? (
          /* ── Send Form ── */
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5">
            <div className="flex items-center gap-2 mb-5">
              <Send className="w-5 h-5 text-orange-400" />
              <h2 className="text-white font-semibold font-display">Send Notification</h2>
            </div>
            <form onSubmit={handleSend} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-white/50 text-xs uppercase tracking-wider">Type</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50">
                    {["New Fine", "Insurance Expiry", "PUC Expired", "Overspeed", "System Alert", "Custom"].map((t) => (
                      <option key={t} value={t} className="bg-gray-900">{t}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-white/50 text-xs uppercase tracking-wider">Priority</label>
                  <select value={form.color} onChange={(e) => setForm({ ...form, color: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50">
                    <option value="yellow" className="bg-gray-900">⚠️ Warning</option>
                    <option value="red"    className="bg-gray-900">🔴 Critical</option>
                    <option value="green"  className="bg-gray-900">✅ Info</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-white/50 text-xs uppercase tracking-wider">Send To</label>
                  <select value={form.target} onChange={(e) => setForm({ ...form, target: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50">
                    <option value="all" className="bg-gray-900">👥 All Users</option>
                    {users.map((u) => (
                      <option key={u.id} value={u.id} className="bg-gray-900">
                        {u.full_name || u.email}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-white/50 text-xs uppercase tracking-wider">Message</label>
                <textarea value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                  required rows={3} placeholder="Enter notification message..."
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50 placeholder:text-white/20 resize-none" />
              </div>

              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs">
                <Users className="w-4 h-4 shrink-0" />
                {form.target === "all"
                  ? `Will be sent to all ${users.length} registered user(s)`
                  : `Will be sent to: ${users.find((u) => u.id === form.target)?.full_name || users.find((u) => u.id === form.target)?.email || "selected user"}`}
              </div>

              <button type="submit" disabled={sending}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors disabled:opacity-70">
                {sending ? <><Loader2 className="w-4 h-4 animate-spin" /> Sending...</> : <><Send className="w-4 h-4" /> Send Notification</>}
              </button>
            </form>
          </div>
        ) : (
          /* ── Notification Feed ── */
          <div className="space-y-4">
            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3 justify-between">
              <div className="flex gap-2 flex-wrap">
                {types.slice(0, 6).map((t) => (
                  <button key={t} onClick={() => setFilterType(t)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors capitalize ${filterType === t ? "bg-orange-500/20 border-orange-500/30 text-orange-400" : "bg-white/5 border-white/10 text-white/50 hover:text-white"}`}>
                    {t === "all" ? "All" : t}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-white/30" />
                  <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..."
                    className="pl-8 pr-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 text-xs outline-none focus:border-orange-500/50 w-40" />
                </div>
                {notifications.length > 0 && (
                  <button onClick={handleDeleteAll}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 hover:bg-red-500/20 text-xs font-medium transition-colors">
                    <Trash2 className="w-3.5 h-3.5" /> Clear All
                  </button>
                )}
              </div>
            </div>

            <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
              {loading ? (
                <div className="p-5 space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-14 rounded-xl bg-white/5 animate-pulse" />)}</div>
              ) : filtered.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-16 gap-3 text-center">
                  <Bell className="w-10 h-10 text-white/20" />
                  <p className="text-white/40 text-sm">No notifications found</p>
                  <p className="text-white/25 text-xs">Notifications appear here when fines are added or broadcasts are sent</p>
                </div>
              ) : (
                filtered.map((n) => {
                  const Icon = TYPE_ICONS[n.type] || Bell;
                  const colorCls = COLOR_CLASSES[n.color] || COLOR_CLASSES.yellow;
                  const badgeCls = BADGE[n.color] || BADGE.yellow;
                  return (
                    <div key={n.id} className={`flex items-start gap-3 px-5 py-4 border-b border-white/5 hover:bg-white/5 transition-colors last:border-0 ${n.read ? "opacity-60" : ""}`}>
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${colorCls}`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full border ${badgeCls}`}>{n.type}</span>
                          {n.profiles && (
                            <span className="text-xs text-white/40">→ {n.profiles.full_name || n.profiles.email}</span>
                          )}
                          {!n.read && <span className="w-2 h-2 bg-orange-500 rounded-full" />}
                        </div>
                        <p className="text-sm text-white/70 mt-1">{n.message}</p>
                        <p className="text-white/30 text-xs mt-0.5">{new Date(n.created_at).toLocaleString("en-IN")}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {n.read && <CheckCheck className="w-3.5 h-3.5 text-green-400" />}
                        <button onClick={() => handleDelete(n.id)} disabled={deleting === n.id}
                          className="p-1.5 rounded-lg text-white/20 hover:text-red-400 hover:bg-red-500/10 transition-colors disabled:opacity-50">
                          {deleting === n.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  );
};

export default AdminNotifications;
