import { AlertTriangle, Zap, Clock, Shield } from "lucide-react";

const alerts = [
  { id: 1, type: "Overspeed", message: "Vehicle exceeded 80 km/h on NH-48", time: "10 min ago", icon: Zap, color: "red" },
  { id: 2, type: "Insurance Expiry", message: "Insurance expires in 24 days", time: "1 hour ago", icon: Shield, color: "yellow" },
  { id: 3, type: "PUC Expired", message: "Pollution certificate has expired", time: "2 days ago", icon: AlertTriangle, color: "red" },
  { id: 4, type: "Idle Alert", message: "Vehicle idle for more than 30 minutes", time: "Yesterday", icon: Clock, color: "yellow" },
];

const colorMap = {
  red: { bg: "bg-red-500/10", border: "border-red-500/20", icon: "text-red-400", badge: "bg-red-500/20 text-red-400" },
  yellow: { bg: "bg-yellow-500/10", border: "border-yellow-500/20", icon: "text-yellow-400", badge: "bg-yellow-500/20 text-yellow-400" },
};

const AlertsSection = () => {
  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 animate-fade-up" style={{ animationDelay: "0.25s" }}>
      <div className="p-5 border-b border-white/10 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-400" />
          <h2 className="text-white font-semibold font-display">Alerts & Notifications</h2>
        </div>
        <span className="text-xs bg-red-500/20 text-red-400 px-2.5 py-1 rounded-full border border-red-500/20 font-semibold">
          {alerts.length} Active
        </span>
      </div>
      <div className="p-4 space-y-3">
        {alerts.map((alert) => {
          const c = colorMap[alert.color as keyof typeof colorMap];
          const Icon = alert.icon;
          return (
            <div key={alert.id} className={`flex items-start gap-3 p-3 rounded-xl border ${c.bg} ${c.border}`}>
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${c.bg} border ${c.border}`}>
                <Icon className={`w-4 h-4 ${c.icon}`} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${c.badge}`}>{alert.type}</span>
                  <span className="text-xs text-white/40 shrink-0">{alert.time}</span>
                </div>
                <p className="text-sm text-white/70 mt-1">{alert.message}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AlertsSection;
