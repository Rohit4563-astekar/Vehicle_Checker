import { useState } from "react";
import { User, Shield, Wrench, FileText, ChevronDown, ChevronUp } from "lucide-react";

const events = [
  { id: 1, type: "Ownership Transfer", detail: "Transferred to Rahul Sharma", date: "Jun 15, 2021", icon: User, color: "blue",
    extra: { from: "Previous Owner: Suresh Patil", document: "Form 29 & 30 submitted", rto: "MH-12 Pune" } },
  { id: 2, type: "Insurance Renewed", detail: "New India Assurance — ₹12,500", date: "Apr 10, 2024", icon: Shield, color: "green",
    extra: { policy: "NIA/2024/MH/00123", validity: "Apr 10, 2024 – Apr 9, 2025", type: "Comprehensive" } },
  { id: 3, type: "Service Done", detail: "Full service at Toyota Authorized Center", date: "Jan 20, 2024", icon: Wrench, color: "orange",
    extra: { center: "Toyota Kalyani Motors, Pune", km: "45,200 km", work: "Oil change, brake pads, AC service" } },
  { id: 4, type: "RC Renewed", detail: "Registration renewed for 10 years", date: "Jun 14, 2021", icon: FileText, color: "green",
    extra: { validity: "Jun 14, 2021 – Jun 13, 2031", rto: "MH-12 Pune", fee: "₹600" } },
  { id: 5, type: "Insurance Renewed", detail: "HDFC Ergo — ₹10,200", date: "Apr 10, 2023", icon: Shield, color: "green",
    extra: { policy: "HDFC/2023/MH/00456", validity: "Apr 10, 2023 – Apr 9, 2024", type: "Comprehensive" } },
];

const colorMap = {
  blue: { bg: "bg-blue-500/20", border: "border-blue-500/30", icon: "text-blue-400", line: "bg-blue-500/30" },
  green: { bg: "bg-green-500/20", border: "border-green-500/30", icon: "text-green-400", line: "bg-green-500/30" },
  orange: { bg: "bg-orange-500/20", border: "border-orange-500/30", icon: "text-orange-400", line: "bg-orange-500/30" },
};

const VehicleTimeline = () => {
  const [expanded, setExpanded] = useState<number | null>(null);

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 animate-fade-up" style={{ animationDelay: "0.3s" }}>
      <div className="p-5 border-b border-white/10">
        <h2 className="text-white font-semibold font-display">Vehicle History Timeline</h2>
        <p className="text-white/40 text-xs mt-0.5">Click any event to expand details</p>
      </div>
      <div className="p-5 space-y-0">
        {events.map((event, i) => {
          const c = colorMap[event.color as keyof typeof colorMap];
          const Icon = event.icon;
          const isLast = i === events.length - 1;
          const isExpanded = expanded === event.id;
          return (
            <div key={event.id} className="flex gap-4">
              <div className="flex flex-col items-center">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border cursor-pointer hover:scale-110 transition-transform ${c.bg} ${c.border}`}
                  onClick={() => setExpanded(isExpanded ? null : event.id)}>
                  <Icon className={`w-4 h-4 ${c.icon}`} />
                </div>
                {!isLast && <div className={`w-0.5 flex-1 my-1 ${c.line} min-h-[20px]`} />}
              </div>
              <div className="pb-4 flex-1">
                <div
                  className="flex items-start justify-between gap-2 cursor-pointer group"
                  onClick={() => setExpanded(isExpanded ? null : event.id)}
                >
                  <div>
                    <p className="text-white text-sm font-medium group-hover:text-orange-300 transition-colors">{event.type}</p>
                    <p className="text-white/50 text-xs mt-0.5">{event.detail}</p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <span className="text-xs text-white/40">{event.date}</span>
                    <span className="text-white/30">{isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}</span>
                  </div>
                </div>
                {isExpanded && (
                  <div className={`mt-2 p-3 rounded-xl border space-y-1.5 ${c.bg} ${c.border}`}>
                    {Object.entries(event.extra).map(([k, v]) => (
                      <div key={k} className="flex items-center justify-between text-xs">
                        <span className="text-white/40 capitalize">{k.replace(/([A-Z])/g, " $1")}</span>
                        <span className="text-white/80">{v}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default VehicleTimeline;
