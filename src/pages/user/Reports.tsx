import { useEffect, useState } from "react";
import { FileText, Download, Share2, Loader2, Car } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Vehicle } from "@/lib/types";
import UserLayout from "@/components/layout/UserLayout";
import Toast from "@/components/dashboard/Toast";

const Reports = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { setLoading(false); return; }
      const { data } = await supabase.from("vehicles").select("*").eq("user_id", user.id);
      setVehicles(data || []);
      setLoading(false);
    };
    load();
  }, []);

  const today = () => new Date().toISOString().split("T")[0];
  const triggerDownload = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  const handleDownload = async (vehicle: Vehicle) => {
    setGenerating(vehicle.id);
    await new Promise((r) => setTimeout(r, 1000));
    const headers = "Field,Value\n";
    const rows = [
      ["Vehicle Number", vehicle.number],
      ["Owner", vehicle.owner],
      ["Model", vehicle.model],
      ["Type", vehicle.type],
      ["Status", vehicle.status],
      ["RC Status", vehicle.rc_status],
      ["RC Expiry", vehicle.rc_expiry],
      ["Insurance Status", vehicle.insurance_status],
      ["Insurance Expiry", vehicle.insurance_expiry],
      ["Insurance Company", vehicle.insurance_company || ""],
      ["PUC Status", vehicle.puc_status],
      ["PUC Expiry", vehicle.puc_expiry],
      ["Fitness Status", vehicle.fitness_status],
      ["Fitness Expiry", vehicle.fitness_expiry],
      ["Fuel Type", vehicle.fuel_type || ""],
      ["Engine Number", vehicle.engine_number || ""],
      ["Chassis Number", vehicle.chassis_number || ""],
      ["RTO Code", vehicle.rto_code || ""],
      ["Registration Date", vehicle.registration_date],
    ].map(([k, v]) => `${k},${v}`).join("\n");
    triggerDownload(new Blob([headers + rows], { type: "text/csv" }), `vehicle_${vehicle.number.replace(/\s+/g, "_")}_${today()}.csv`);
    setGenerating(null);
    setToast({ msg: `Report for ${vehicle.number} downloaded!`, type: "success" });
  };

  const handleDownloadAll = async () => {
    setGenerating("all");
    await new Promise((r) => setTimeout(r, 1200));
    const headers = "Number,Owner,Model,Type,Status,RC,Insurance,PUC,Fitness,Fuel,RTO\n";
    const rows = vehicles.map((v) =>
      `${v.number},${v.owner},${v.model},${v.type},${v.status},${v.rc_status},${v.insurance_status},${v.puc_status},${v.fitness_status},${v.fuel_type || ""},${v.rto_code || ""}`
    ).join("\n");
    triggerDownload(new Blob([headers + rows], { type: "text/csv" }), `my_vehicles_report_${today()}.csv`);
    setGenerating(null);
    setToast({ msg: "All vehicles report downloaded!", type: "success" });
  };

  const handleShare = (vehicle: Vehicle) => {
    const text = `Vehicle: ${vehicle.number} | Owner: ${vehicle.owner} | Model: ${vehicle.model} | Status: ${vehicle.status}`;
    navigator.clipboard?.writeText(text);
    setToast({ msg: "Vehicle info copied to clipboard!", type: "success" });
  };

  return (
    <UserLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div className="space-y-5 animate-fade-up">
        <p className="text-white/50 text-sm">Download or share vehicle reports</p>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(3)].map((_, i) => <div key={i} className="h-40 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />)}
          </div>
        ) : vehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 rounded-2xl bg-white/5 border border-white/10 text-center">
            <FileText className="w-10 h-10 text-white/20" />
            <p className="text-white/50">No vehicles to generate reports for</p>
            <a href="/vehicles" className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors">Add a Vehicle</a>
          </div>
        ) : (
          <>
            <button onClick={handleDownloadAll} disabled={generating === "all"}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:border-orange-500/30 text-white/70 hover:text-white text-sm font-medium transition-colors disabled:opacity-60">
              {generating === "all" ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</> : <><Download className="w-4 h-4" /> Download All Vehicles</>}
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {vehicles.map((v) => (
                <div key={v.id} className="rounded-2xl bg-white/5 border border-white/10 p-5 hover:border-orange-500/20 transition-colors">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-11 h-11 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center shrink-0">
                      <Car className="w-5 h-5 text-orange-400" />
                    </div>
                    <div>
                      <p className="text-white font-bold tracking-widest">{v.number}</p>
                      <p className="text-white/50 text-xs">{v.model} · {v.owner}</p>
                    </div>
                    <span className={`ml-auto text-xs px-2 py-0.5 rounded-full font-semibold border ${v.status === "Active" ? "bg-green-500/20 text-green-400 border-green-500/20" : "bg-red-500/20 text-red-400 border-red-500/20"}`}>
                      {v.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs mb-4">
                    {[["RC", v.rc_status], ["Insurance", v.insurance_status], ["PUC", v.puc_status], ["Fitness", v.fitness_status]].map(([k, val]) => (
                      <div key={k} className="flex items-center justify-between p-2 rounded-lg bg-white/5 border border-white/10">
                        <span className="text-white/40">{k}</span>
                        <span className={val === "Valid" ? "text-green-400 font-medium" : "text-red-400 font-medium"}>{val}</span>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <button onClick={() => handleDownload(v)} disabled={generating === v.id}
                      className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors disabled:opacity-70">
                      {generating === v.id ? <><Loader2 className="w-4 h-4 animate-spin" /> Generating...</> : <><Download className="w-4 h-4" /> Download</>}
                    </button>
                    <button onClick={() => handleShare(v)}
                      className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 hover:text-white text-sm font-medium transition-colors">
                      <Share2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </UserLayout>
  );
};

export default Reports;
