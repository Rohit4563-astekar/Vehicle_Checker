import { useEffect, useState } from "react";
import { Bell, Check, CheckCheck, Zap, Shield, AlertTriangle, Clock, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Notification } from "@/lib/types";
import UserLayout from "@/components/layout/UserLayout";

const iconMap: Record<string, any> = { Overspeed: Zap, "Insurance Expiry": Shield, "PUC Expired": AlertTriangle, "Idle Alert": Clock };
const colorMap = {
  red: { bg: "bg-red-500/10", border: "border-red-500/20", icon: "text-red-400", badge: "bg-red-500/20 text-red-400" },
  yellow: { bg: "bg-yellow-500/10", border: "border-yellow-500/20", icon: "text-yellow-400", badge: "bg-yellow-500/20 text-yellow-400" },
  green: { bg: "bg-green-500/10", border: "border-green-500/20", icon: "text-green-400", badge: "bg-green-500/20 text-green-400" },
};

const Notifications = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAll, setMarkingAll] = useState(false);

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase.from("notifications").select("*").eq("user_id", user.id).order("created_at", { ascending: false });
    setNotifications(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id: string) => {
    await supabase.from("notifications").update({ read: true }).eq("id", id);
    setNotifications((prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n));
  };

  const markAllRead = async () => {
    setMarkingAll(true);
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from("notifications").update({ read: true }).eq("user_id", user!.id).eq("read", false);
    setMarkingAll(false);
    load();
  };

  const unread = notifications.filter((n) => !n.read).length;

  return (
    <UserLayout>
      <div className="space-y-5 animate-fade-up">
        <div className="flex items-center justify-between">
          <p className="text-white/50 text-sm">{unread} unread notification{unread !== 1 ? "s" : ""}</p>
          {unread > 0 && (
            <button onClick={markAllRead} disabled={markingAll} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 hover:text-white text-xs font-medium transition-colors disabled:opacity-50">
              {markingAll ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CheckCheck className="w-3.5 h-3.5" />}
              Mark all read
            </button>
          )}
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-16 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />)}</div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 rounded-2xl bg-white/5 border border-white/10 text-center">
            <Bell className="w-10 h-10 text-white/20" />
            <p className="text-white/50">No notifications yet</p>
            <p className="text-white/30 text-xs">Alerts about your vehicles will appear here</p>
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => {
              const c = colorMap[n.color] || colorMap.yellow;
              const Icon = iconMap[n.type] || Bell;
              return (
                <div key={n.id} className={`flex items-start gap-3 p-4 rounded-2xl border transition-all ${c.bg} ${c.border} ${n.read ? "opacity-60" : ""}`}>
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${c.bg} ${c.border}`}>
                    <Icon className={`w-4 h-4 ${c.icon}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${c.badge}`}>{n.type}</span>
                      <span className="text-xs text-white/40 shrink-0">{new Date(n.created_at).toLocaleDateString("en-IN")}</span>
                    </div>
                    <p className="text-sm text-white/70 mt-1">{n.message}</p>
                  </div>
                  {!n.read && (
                    <button onClick={() => markRead(n.id)} className="shrink-0 p-1.5 rounded-lg text-white/30 hover:text-green-400 hover:bg-green-500/10 transition-colors" title="Mark as read">
                      <Check className="w-4 h-4" />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </UserLayout>
  );
};

export default Notifications;
