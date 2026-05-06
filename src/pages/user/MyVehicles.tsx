import { useEffect, useState } from "react";
import { Car, Trash2, Eye, Loader2, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { Vehicle } from "@/lib/types";
import UserLayout from "@/components/layout/UserLayout";
import Toast from "@/components/dashboard/Toast";

const MyVehicles = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [detail, setDetail] = useState<Vehicle | null>(null);

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data } = await supabase
      .from("vehicles")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });
    setVehicles(data || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: string) => {
    setDeleting(id);
    await supabase.from("vehicles").delete().eq("id", id);
    setDeleting(null);
    setToast({ msg: "Vehicle removed.", type: "success" });
    load();
  };

  return (
    <UserLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      <div className="space-y-5 animate-fade-up">
        <p className="text-white/50 text-sm">
          {vehicles.length} vehicle{vehicles.length !== 1 ? "s" : ""} registered to your account
        </p>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />
            ))}
          </div>
        ) : vehicles.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 gap-4 rounded-2xl bg-white/5 border border-white/10 text-center">
            <Car className="w-12 h-12 text-white/20" />
            <p className="text-white/50 font-medium">No vehicles assigned yet</p>
            <p className="text-white/30 text-sm">Vehicles are added by the admin. Contact support if yours is missing.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {vehicles.map((v) => (
              <div key={v.id} className="rounded-2xl bg-white/5 border border-white/10 p-5 hover:border-orange-500/20 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center shrink-0">
                      <Car className="w-5 h-5 text-orange-400" />
                    </div>
                    <div>
                      <p className="text-white font-bold plate-input tracking-widest">{v.number}</p>
                      <p className="text-white/50 text-xs mt-0.5">{v.model} · {v.type}</p>
                    </div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-semibold border shrink-0 ${
                    v.status === "Active"
                      ? "bg-green-500/20 text-green-400 border-green-500/20"
                      : "bg-red-500/20 text-red-400 border-red-500/20"
                  }`}>
                    {v.status}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-white/50">
                  <span>Owner: <span className="text-white/70">{v.owner}</span></span>
                  <span>Fuel: <span className="text-white/70">{v.fuel_type || "—"}</span></span>
                  <span>RC: <span className={v.rc_status === "Valid" ? "text-green-400" : "text-red-400"}>{v.rc_status}</span></span>
                  <span>Insurance: <span className={v.insurance_status === "Valid" ? "text-green-400" : "text-red-400"}>{v.insurance_status}</span></span>
                </div>

                <div className="mt-4 flex gap-2">
                  <button
                    onClick={() => setDetail(v)}
                    className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 text-white/60 hover:text-white text-xs font-medium transition-colors"
                  >
                    <Eye className="w-3.5 h-3.5" /> View Details
                  </button>
                  <button
                    onClick={() => handleDelete(v.id)}
                    disabled={deleting === v.id}
                    className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 text-red-400 text-xs font-medium transition-colors disabled:opacity-50"
                  >
                    {deleting === v.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Detail Drawer */}
      {detail && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setDetail(null)} />
          <div className="relative ml-auto w-full max-w-md h-full border-l border-white/10 flex flex-col overflow-y-auto theme-drawer">
            <div className="flex items-center justify-between p-5 border-b border-white/10 shrink-0">
              <h2 className="text-white font-semibold font-display">Vehicle Details</h2>
              <button onClick={() => setDetail(null)} className="text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/10">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 space-y-3">
              {([
                ["Vehicle Number", detail.number],
                ["Owner", detail.owner],
                ["Model", detail.model],
                ["Type", detail.type],
                ["Fuel Type", detail.fuel_type || "—"],
                ["Status", detail.status],
                ["Registration Date", new Date(detail.registration_date).toLocaleDateString("en-IN")],
                ["RC Status", detail.rc_status],
                ["RC Expiry", detail.rc_expiry || "—"],
                ["Insurance", detail.insurance_status],
                ["Insurance Expiry", detail.insurance_expiry || "—"],
                ["Insurance Company", detail.insurance_company || "—"],
                ["PUC Status", detail.puc_status],
                ["PUC Expiry", detail.puc_expiry || "—"],
                ["Fitness Status", detail.fitness_status],
                ["Fitness Expiry", detail.fitness_expiry || "—"],
                ["RTO Code", detail.rto_code || "—"],
                ["Engine No.", detail.engine_number ? `ENG••••${detail.engine_number.slice(-4)}` : "—"],
                ["Chassis No.", detail.chassis_number ? `CHS••••${detail.chassis_number.slice(-4)}` : "—"],
              ] as [string, string][]).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-white/50 text-sm">{k}</span>
                  <span className="text-white text-sm font-medium">{v}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </UserLayout>
  );
};

export default MyVehicles;
