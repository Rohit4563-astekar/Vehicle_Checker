import { useState } from "react";
import { MapPin, Building2, Maximize2, X, Calendar, Hash } from "lucide-react";

const MapContent = ({ expanded }: { expanded: boolean }) => (
  <div className={`relative bg-gradient-to-br from-[hsl(220,85%,10%)] to-[hsl(220,60%,15%)] flex items-center justify-center overflow-hidden ${expanded ? "h-[60vh]" : "h-64"}`}>
    <div className="absolute inset-0 opacity-10"
      style={{
        backgroundImage: "linear-gradient(hsl(220,85%,50%) 1px, transparent 1px), linear-gradient(90deg, hsl(220,85%,50%) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
      }}
    />
    <div className="relative z-10 flex flex-col items-center gap-3">
      <div className="w-6 h-6 bg-orange-500 rounded-full border-2 border-white shadow-lg shadow-orange-500/50" />
      <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-xl px-4 py-2 text-center">
        <p className="text-white text-sm font-medium">Pune, Maharashtra</p>
        <p className="text-white/50 text-xs">18.5204° N, 73.8567° E</p>
      </div>
    </div>
    {expanded && (
      <div className="absolute bottom-4 left-4 flex gap-2">
        {["+", "−"].map((z) => (
          <button key={z} className="w-8 h-8 rounded-lg bg-white/10 border border-white/20 text-white font-bold hover:bg-white/20 transition-colors">{z}</button>
        ))}
      </div>
    )}
  </div>
);

const infoItems = [
  { Icon: Building2, label: "RTO Office",        value: "Pune, MH-12"  },
  { Icon: Hash,      label: "RTO Code",           value: "MH-12"        },
  { Icon: Calendar,  label: "Reg. Date",          value: "15 Jun 2021"  },
];

const MapSection = () => {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden animate-fade-up" style={{ animationDelay: "0.2s" }}>
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-orange-400" />
            <h2 className="text-white font-semibold font-display">Registered Location</h2>
          </div>
          <button onClick={() => setExpanded(true)} className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors">
            <Maximize2 className="w-4 h-4" />
          </button>
        </div>

        <MapContent expanded={false} />

        <div className="p-4 grid grid-cols-3 gap-3">
          {infoItems.map(({ Icon, label, value }) => (
            <div key={label} className="flex flex-col gap-0.5">
              <div className="flex items-center gap-1.5 text-white/40 text-xs">
                <Icon className="w-3.5 h-3.5 text-orange-400" />
                {label}
              </div>
              <p className="text-white text-xs font-medium">{value}</p>
            </div>
          ))}
        </div>
      </div>

      {expanded && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-4xl rounded-2xl overflow-hidden border border-white/10 shadow-2xl theme-drawer">
            <div className="p-4 border-b border-white/10 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-orange-400" />
                <span className="text-white font-semibold">Registered Location — Pune, Maharashtra</span>
              </div>
              <button onClick={() => setExpanded(false)} className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <MapContent expanded={true} />
            <div className="p-4 grid grid-cols-3 gap-3">
              {infoItems.map(({ label, value }) => (
                <div key={label} className="p-3 rounded-xl bg-white/5 border border-white/10 text-center">
                  <p className="text-white/40 text-xs">{label}</p>
                  <p className="text-white font-medium mt-0.5">{value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default MapSection;
