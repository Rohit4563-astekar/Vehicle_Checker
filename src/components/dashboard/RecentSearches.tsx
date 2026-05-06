import { Clock, ArrowRight, Loader2 } from "lucide-react";
import { useState } from "react";
import { recentSearches } from "@/data/mockVehicle";

const statusColor = {
  Active: "bg-green-500/20 text-green-400 border-green-500/20",
  Expired: "bg-red-500/20 text-red-400 border-red-500/20",
};

const RecentSearches = ({ onLoad }: { onLoad?: (number: string) => void }) => {
  const [loading, setLoading] = useState<string | null>(null);

  const handleClick = (number: string) => {
    setLoading(number);
    setTimeout(() => {
      setLoading(null);
      onLoad?.(number);
    }, 1200);
  };

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 animate-fade-up" style={{ animationDelay: "0.45s" }}>
      <div className="p-5 border-b border-white/10 flex items-center gap-2">
        <Clock className="w-5 h-5 text-orange-400" />
        <h2 className="text-white font-semibold font-display">Recent Searches</h2>
      </div>
      <div className="p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        {recentSearches.map((v) => (
          <div
            key={v.number}
            onClick={() => handleClick(v.number)}
            className="flex items-center justify-between gap-3 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 hover:border-orange-500/20 transition-all duration-200 group cursor-pointer"
          >
            <div>
              <p className="text-white font-mono font-bold tracking-wider text-sm">{v.number}</p>
              <p className="text-white/50 text-xs mt-0.5">{v.model}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs px-2 py-0.5 rounded-full border font-semibold ${statusColor[v.status as keyof typeof statusColor]}`}>
                {v.status}
              </span>
              {loading === v.number
                ? <Loader2 className="w-4 h-4 text-orange-400 animate-spin" />
                : <ArrowRight className="w-4 h-4 text-white/30 group-hover:text-orange-400 transition-colors" />
              }
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default RecentSearches;
