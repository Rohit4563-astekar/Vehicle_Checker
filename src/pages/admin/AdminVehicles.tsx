import { useState } from "react";
import { Search, Car, Eye, X, Filter } from "lucide-react";
import { vehicleDatabase, VehicleRecord } from "@/data/vehicleDatabase";
import AdminLayout from "@/components/admin/AdminLayout";

const AdminVehicles = () => {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [detail, setDetail] = useState<VehicleRecord | null>(null);
  const [page, setPage] = useState(1);
  const PER_PAGE = 20;

  const filtered = vehicleDatabase.filter((v) => {
    const matchSearch = v.number.includes(search.toUpperCase()) ||
      v.owner.toLowerCase().includes(search.toLowerCase()) ||
      v.model.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === "all" || v.status === statusFilter;
    return matchSearch && matchStatus;
  });

  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);
  const totalPages = Math.ceil(filtered.length / PER_PAGE);

  return (
    <AdminLayout>
      <div className="space-y-5 animate-fade-up">
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search number, owner, model..."
              className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 text-sm outline-none focus:border-orange-500/50" />
          </div>
          <div className="flex gap-2">
            {["all", "Active", "Expired"].map((s) => (
              <button key={s} onClick={() => { setStatusFilter(s); setPage(1); }}
                className={`px-3 py-2 rounded-xl text-xs font-medium border transition-colors ${statusFilter === s ? "bg-orange-500/20 border-orange-500/30 text-orange-400" : "bg-white/5 border-white/10 text-white/50 hover:text-white"}`}>
                {s === "all" ? "All" : s}
              </button>
            ))}
          </div>
          <span className="text-white/40 text-sm ml-auto">{filtered.length.toLocaleString()} vehicles</span>
        </div>

        <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
          <div className="hidden md:grid grid-cols-6 gap-3 px-5 py-3 border-b border-white/10 text-xs text-white/40 uppercase tracking-wider">
            <span>Number</span><span>Owner</span><span>Model</span><span>Type</span><span>Status</span><span>Action</span>
          </div>
          {paginated.map((v) => (
            <div key={v.number} className="grid grid-cols-2 md:grid-cols-6 gap-2 md:gap-3 px-5 py-3.5 border-b border-white/5 hover:bg-white/5 transition-colors items-center">
              <span className="text-white font-mono font-bold text-sm">{v.number}</span>
              <span className="text-white/70 text-sm">{v.owner}</span>
              <span className="text-white/50 text-sm hidden md:block">{v.model}</span>
              <span className="text-white/40 text-sm hidden md:block">{v.type}</span>
              <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border w-fit ${v.status === "Active" ? "bg-green-500/20 text-green-400 border-green-500/20" : "bg-red-500/20 text-red-400 border-red-500/20"}`}>
                {v.status}
              </span>
              <button onClick={() => setDetail(v)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-white/50 hover:text-white text-xs transition-colors w-fit">
                <Eye className="w-3.5 h-3.5" /> View
              </button>
            </div>
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-center gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page === 1}
              className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/50 hover:text-white text-sm disabled:opacity-30 transition-colors">← Prev</button>
            <span className="text-white/40 text-sm">Page {page} of {totalPages}</span>
            <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page === totalPages}
              className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-white/50 hover:text-white text-sm disabled:opacity-30 transition-colors">Next →</button>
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
              <button onClick={() => setDetail(null)} className="text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>
            <div className="p-5 space-y-2">
              {([
                ["Number", detail.number], ["Owner", detail.owner], ["Model", detail.model],
                ["Type", detail.type], ["Fuel", detail.fuel_type], ["Status", detail.status],
                ["Reg. Date", detail.registration_date], ["RTO", detail.rto_code],
                ["RC Status", detail.rc_status], ["RC Expiry", detail.rc_expiry],
                ["Insurance", detail.insurance_status], ["Ins. Expiry", detail.insurance_expiry],
                ["Ins. Company", detail.insurance_company], ["Policy No.", detail.insurance_policy],
                ["PUC Status", detail.puc_status], ["PUC Expiry", detail.puc_expiry],
                ["Fitness", detail.fitness_status], ["Fitness Expiry", detail.fitness_expiry],
                ["Engine No.", detail.engine_number], ["Chassis No.", detail.chassis_number],
              ] as [string, string][]).map(([k, v]) => (
                <div key={k} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
                  <span className="text-white/50 text-sm">{k}</span>
                  <span className="text-white text-sm font-medium font-mono">{v || "—"}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminVehicles;
