import { useState } from "react";
import { Search, FileText, CheckCircle, XCircle, Edit2, X, Save, Loader2 } from "lucide-react";
import { vehicleDatabase, VehicleRecord } from "@/data/vehicleDatabase";
import AdminLayout from "@/components/admin/AdminLayout";
import Toast from "@/components/dashboard/Toast";

const docFields = [
  { key: "rc_status", label: "RC Status", expiry: "rc_expiry" },
  { key: "insurance_status", label: "Insurance", expiry: "insurance_expiry" },
  { key: "puc_status", label: "PUC", expiry: "puc_expiry" },
  { key: "fitness_status", label: "Fitness", expiry: "fitness_expiry" },
];

const AdminRecords = () => {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<VehicleRecord | null>(null);
  const [editData, setEditData] = useState<Partial<VehicleRecord>>({});
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const results = search.length > 2
    ? vehicleDatabase.filter((v) => v.number.includes(search.toUpperCase()) || v.owner.toLowerCase().includes(search.toLowerCase())).slice(0, 15)
    : [];

  const handleEdit = (v: VehicleRecord) => {
    setEditing(v);
    setEditData({
      rc_status: v.rc_status, rc_expiry: v.rc_expiry,
      insurance_status: v.insurance_status, insurance_expiry: v.insurance_expiry,
      insurance_company: v.insurance_company, insurance_policy: v.insurance_policy,
      puc_status: v.puc_status, puc_expiry: v.puc_expiry,
      fitness_status: v.fitness_status, fitness_expiry: v.fitness_expiry,
      status: v.status,
    });
  };

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 800));
    setSaving(false);
    setEditing(null);
    setToast({ msg: `Records updated for ${editing?.number} (session only — connect DB to persist)`, type: "success" });
  };

  return (
    <AdminLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div className="space-y-5 animate-fade-up">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search vehicle number or owner..."
            className="w-full pl-9 pr-4 py-2.5 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/25 text-sm outline-none focus:border-orange-500/50" />
        </div>

        {search.length <= 2 && (
          <div className="flex flex-col items-center justify-center py-16 gap-3 rounded-2xl bg-white/5 border border-white/10 text-center">
            <FileText className="w-10 h-10 text-white/20" />
            <p className="text-white/50">Search a vehicle to view and update its records</p>
          </div>
        )}

        {results.length > 0 && (
          <div className="space-y-3">
            {results.map((v) => (
              <div key={v.number} className="rounded-2xl bg-white/5 border border-white/10 p-5">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <p className="text-white font-bold plate-input tracking-widest">{v.number}</p>
                    <p className="text-white/50 text-xs mt-0.5">{v.owner} · {v.model}</p>
                  </div>
                  <button onClick={() => handleEdit(v)} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-orange-500/20 border border-orange-500/30 text-orange-400 text-xs font-medium hover:bg-orange-500/30 transition-colors">
                    <Edit2 className="w-3.5 h-3.5" /> Edit Records
                  </button>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {docFields.map((f) => {
                    const status = (v as any)[f.key];
                    const expiry = (v as any)[f.expiry];
                    return (
                      <div key={f.key} className={`p-3 rounded-xl border ${status === "Valid" ? "bg-green-500/10 border-green-500/20" : "bg-red-500/10 border-red-500/20"}`}>
                        <div className="flex items-center gap-1.5 mb-1">
                          {status === "Valid" ? <CheckCircle className="w-3.5 h-3.5 text-green-400" /> : <XCircle className="w-3.5 h-3.5 text-red-400" />}
                          <span className="text-white/60 text-xs">{f.label}</span>
                        </div>
                        <p className={`text-xs font-semibold ${status === "Valid" ? "text-green-400" : "text-red-400"}`}>{status}</p>
                        {expiry && <p className="text-white/30 text-xs mt-0.5">{expiry}</p>}
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Edit Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setEditing(null)} />
          <div className="relative w-full max-w-lg rounded-2xl border border-white/10 shadow-2xl max-h-[90vh] flex flex-col theme-modal">
            <div className="flex items-center justify-between p-5 border-b border-white/10 shrink-0">
              <h2 className="text-white font-semibold font-display">Update Records — {editing.number}</h2>
              <button onClick={() => setEditing(null)} className="text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>
            <div className="overflow-y-auto p-5 space-y-4">
              <div className="space-y-1">
                <label className="text-white/50 text-xs uppercase tracking-wider">Overall Status</label>
                <select value={editData.status} onChange={(e) => setEditData({ ...editData, status: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50">
                  {["Active", "Expired", "Blacklisted"].map((o) => <option key={o} value={o} className="bg-gray-900">{o}</option>)}
                </select>
              </div>
              {docFields.map((f) => (
                <div key={f.key} className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-white/50 text-xs uppercase tracking-wider">{f.label} Status</label>
                    <select value={(editData as any)[f.key]} onChange={(e) => setEditData({ ...editData, [f.key]: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50">
                      {["Valid", "Expired"].map((o) => <option key={o} value={o} className="bg-gray-900">{o}</option>)}
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-white/50 text-xs uppercase tracking-wider">{f.label} Expiry</label>
                    <input type="date" value={(editData as any)[f.expiry] || ""} onChange={(e) => setEditData({ ...editData, [f.expiry]: e.target.value })}
                      className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50" />
                  </div>
                </div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-white/50 text-xs uppercase tracking-wider">Insurance Company</label>
                  <input value={editData.insurance_company || ""} onChange={(e) => setEditData({ ...editData, insurance_company: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50" />
                </div>
                <div className="space-y-1">
                  <label className="text-white/50 text-xs uppercase tracking-wider">Policy Number</label>
                  <input value={editData.insurance_policy || ""} onChange={(e) => setEditData({ ...editData, insurance_policy: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50" />
                </div>
              </div>
            </div>
            <div className="p-5 border-t border-white/10 shrink-0">
              <button onClick={handleSave} disabled={saving} className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors disabled:opacity-70 flex items-center justify-center gap-2">
                {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : <><Save className="w-4 h-4" /> Save Changes</>}
              </button>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminRecords;
