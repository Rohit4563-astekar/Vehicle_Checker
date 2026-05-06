import { useEffect, useState } from "react";
import { Car, Calendar, Shield, Wrench, FileText, ChevronDown, ChevronUp, Fuel, MapPin } from "lucide-react";
import { supabase } from "@/lib/supabase";
import UserLayout from "@/components/layout/UserLayout";

interface SavedVehicle {
  id: string;
  number: string;
  owner: string;
  model: string;
  type: string;
  registration_date: string;
  status: string;
  rc_status: string;
  rc_expiry: string;
  insurance_status: string;
  insurance_expiry: string;
  insurance_company: string;
  insurance_policy: string;
  puc_status: string;
  puc_expiry: string;
  fitness_status: string;
  fitness_expiry: string;
  fuel_type: string;
  engine_number: string;
  chassis_number: string;
  rto_code: string;
  created_at: string;
}

const statusColor = (s: string) =>
  s === "Valid" || s === "Active"
    ? "text-green-400"
    : s === "Expired"
    ? "text-red-400"
    : "text-yellow-400";

const VehicleCard = ({ v }: { v: SavedVehicle }) => {
  const [open, setOpen] = useState(false);

  const timeline = [
    { label: "Registered", date: v.registration_date, icon: Car, color: "blue" },
    { label: `RC — ${v.rc_status}`, date: v.rc_expiry, icon: FileText, color: v.rc_status === "Valid" ? "green" : "red" },
    { label: `Insurance — ${v.insurance_company}`, date: v.insurance_expiry, icon: Shield, color: v.insurance_status === "Valid" ? "green" : "red" },
    { label: `PUC — ${v.puc_status}`, date: v.puc_expiry, icon: Wrench, color: v.puc_status === "Valid" ? "green" : "red" },
    { label: `Fitness — ${v.fitness_status}`, date: v.fitness_expiry, icon: FileText, color: v.fitness_status === "Valid" ? "green" : "red" },
  ].filter((t) => t.date);

  const colorMap: Record<string, { bg: string; border: string; icon: string; line: string }> = {
    blue: { bg: "bg-blue-500/20", border: "border-blue-500/30", icon: "text-blue-400", line: "bg-blue-500/30" },
    green: { bg: "bg-green-500/20", border: "border-green-500/30", icon: "text-green-400", line: "bg-green-500/30" },
    red: { bg: "bg-red-500/20", border: "border-red-500/30", icon: "text-red-400", line: "bg-red-500/30" },
    yellow: { bg: "bg-yellow-500/20", border: "border-yellow-500/30", icon: "text-yellow-400", line: "bg-yellow-500/30" },
  };

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden hover:border-orange-500/20 transition-colors">
      {/* Header */}
      <div className="p-5 flex items-start justify-between gap-3 cursor-pointer" onClick={() => setOpen(!open)}>
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center shrink-0">
            <Car className="w-5 h-5 text-orange-400" />
          </div>
          <div>
            <p className="text-white font-bold plate-input tracking-widest">{v.number}</p>
            <p className="text-white/50 text-xs mt-0.5">{v.owner} · {v.model} · {v.type}</p>
            <div className="flex flex-wrap gap-3 mt-1 text-xs text-white/30">
              <span className="flex items-center gap-1"><Fuel className="w-3 h-3" />{v.fuel_type}</span>
              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{v.rto_code}</span>
              <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />
                {v.registration_date ? new Date(v.registration_date).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—"}
              </span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border ${v.status === "Active" ? "bg-green-500/20 text-green-400 border-green-500/20" : "bg-red-500/20 text-red-400 border-red-500/20"}`}>
            {v.status}
          </span>
          {open ? <ChevronUp className="w-4 h-4 text-white/30" /> : <ChevronDown className="w-4 h-4 text-white/30" />}
        </div>
      </div>

      {/* Timeline */}
      {open && (
        <div className="px-5 pb-5 border-t border-white/10 pt-4">
          <p className="text-white/40 text-xs uppercase tracking-wider mb-4">Document Timeline</p>
          <div className="space-y-0">
            {timeline.map((item, i) => {
              const c = colorMap[item.color] || colorMap.green;
              const Icon = item.icon;
              const isLast = i === timeline.length - 1;
              return (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 border ${c.bg} ${c.border}`}>
                      <Icon className={`w-3.5 h-3.5 ${c.icon}`} />
                    </div>
                    {!isLast && <div className={`w-0.5 flex-1 my-1 min-h-[16px] ${c.line}`} />}
                  </div>
                  <div className="pb-3 flex-1">
                    <div className="flex items-center justify-between">
                      <p className="text-white/80 text-sm">{item.label}</p>
                      <span className="text-white/40 text-xs">
                        {item.date ? new Date(item.date).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "—"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Extra details */}
          <div className="mt-4 grid grid-cols-2 gap-2">
            {[
              ["Insurance Policy", v.insurance_policy || "—"],
              ["Engine No.", v.engine_number ? `ENG••••${v.engine_number.slice(-4)}` : "—"],
              ["Chassis No.", v.chassis_number ? `CHS••••${v.chassis_number.slice(-4)}` : "—"],
              ["RTO", v.rto_code || "—"],
            ].map(([k, val]) => (
              <div key={k} className="p-2.5 rounded-xl bg-white/5 border border-white/10">
                <p className="text-white/40 text-xs">{k}</p>
                <p className="text-white/80 text-xs font-medium mt-0.5 font-mono">{val}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const VehicleHistory = () => {
  const [vehicles, setVehicles] = useState<SavedVehicle[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("search_history")
        .select("*")
        .eq("user_id", user.id)
        .order("searched_at", { ascending: false });
      setVehicles(data || []);
      setLoading(false);
    };
    load();
  }, []);

  return (
    <UserLayout>
      <div className="space-y-5 animate-fade-up">
        <div className="flex items-center justify-between">
          <p className="text-white/50 text-sm">{vehicles.length} vehicle{vehicles.length !== 1 ? "s" : ""} searched</p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => <div key={i} className="h-24 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />)}
          </div>
        ) : vehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 rounded-2xl bg-white/5 border border-white/10 text-center">
            <Car className="w-12 h-12 text-white/20" />
            <p className="text-white/50 font-medium">No vehicle history yet</p>
            <p className="text-white/30 text-sm">Search a vehicle on the Dashboard and save it to see its history here.</p>
            <a href="/dashboard" className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors">
              Go to Dashboard →
            </a>
          </div>
        ) : (
          <div className="space-y-4">
            {vehicles.map((v) => <VehicleCard key={v.id} v={v} />)}
          </div>
        )}
      </div>
    </UserLayout>
  );
};

export default VehicleHistory;
