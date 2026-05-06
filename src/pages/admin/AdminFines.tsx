import { useEffect, useState } from "react";
import { CreditCard, Plus, Trash2, Loader2, X, Search, Bell, Upload, Image, Eye } from "lucide-react";
import { supabase } from "@/lib/supabase";
import AdminLayout from "@/components/admin/AdminLayout";
import Toast from "@/components/dashboard/Toast";

const AdminFines = () => {
  const [fines, setFines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<string | null>(null);
  const [updating, setUpdating] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);
  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [form, setForm] = useState({
    violation_type: "", vehicle_number: "", date: "", location: "", amount: "", challan_number: "",
  });

  const load = async () => {
    const { data, error } = await supabase
      .from("fines")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error) setFines(data || []);
    setLoading(false);
  };

  useEffect(() => {
    load();

    // Real-time subscription — auto-refresh when any fine changes (user pays, etc.)
    const channel = supabase
      .channel("fines-changes")
      .on("postgres_changes", { event: "*", schema: "public", table: "fines" }, () => {
        load();
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, []);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleDelete = async (id: string) => {
    setDeleting(id);
    await supabase.from("fines").delete().eq("id", id);
    setDeleting(null);
    setToast({ msg: "Fine deleted.", type: "success" });
    load();
  };

  const handleToggleStatus = async (fine: any) => {
    setUpdating(fine.id);
    const newStatus = fine.status === "Paid" ? "Unpaid" : "Paid";
    await supabase.from("fines").update({ status: newStatus }).eq("id", fine.id);
    setUpdating(null);
    load();
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.vehicle_number.trim()) return;
    setSaving(true);

    const plateNumber = form.vehicle_number.replace(/\s+/g, "").toUpperCase();

    // 1. Upload image to Supabase Storage if provided
    let violation_image_url: string | null = null;
    if (imageFile) {
      const ext = imageFile.name.split(".").pop();
      const fileName = `${plateNumber}_${Date.now()}.${ext}`;
      const { data: uploadData, error: uploadErr } = await supabase.storage
        .from("violations")
        .upload(fileName, imageFile, { upsert: true });

      if (uploadErr) {
        setSaving(false);
        setToast({ msg: `Image upload failed: ${uploadErr.message}`, type: "error" });
        return;
      }

      const { data: urlData } = supabase.storage.from("violations").getPublicUrl(fileName);
      violation_image_url = urlData.publicUrl;
    }

    // 2. Insert fine
    const { data: newFine, error } = await supabase
      .from("fines")
      .insert({
        vehicle_number: plateNumber,
        violation_type: form.violation_type,
        date: form.date,
        location: form.location,
        amount: parseInt(form.amount),
        challan_number: form.challan_number || null,
        violation_image_url,
        status: "Unpaid",
      })
      .select()
      .single();

    if (error) {
      setSaving(false);
      setToast({ msg: error.message, type: "error" });
      return;
    }

    // 3. Find users who saved this vehicle and notify them
    const { data: savedVehicles } = await supabase
      .from("vehicles")
      .select("user_id, id")
      .eq("number", plateNumber);

    if (savedVehicles && savedVehicles.length > 0) {
      const notifications = savedVehicles.map((v: any) => ({
        user_id: v.user_id,
        vehicle_id: v.id,
        type: "New Fine",
        message: `A challan of ₹${parseInt(form.amount).toLocaleString()} has been issued for ${plateNumber} at ${form.location} for ${form.violation_type || "traffic violation"}.${violation_image_url ? " Violation image attached." : ""}`,
        color: "red",
        read: false,
      }));
      await supabase.from("notifications").insert(notifications);
      await supabase.from("fines").update({ user_id: savedVehicles[0].user_id, vehicle_id: savedVehicles[0].id }).eq("id", newFine.id);
    }

    setSaving(false);
    const notified = savedVehicles?.length || 0;
    setToast({
      msg: `Fine added for ${plateNumber}${notified > 0 ? ` · ${notified} user(s) notified` : ""}${violation_image_url ? " · Image uploaded" : ""}`,
      type: "success",
    });
    setShowForm(false);
    setForm({ violation_type: "", vehicle_number: "", date: "", location: "", amount: "", challan_number: "" });
    setImageFile(null);
    setImagePreview(null);
    load();
  };

  const filtered = fines.filter((f) => {
    const matchFilter = filter === "all" || f.status === filter;
    const matchSearch = !search ||
      (f.vehicle_number || "").includes(search.toUpperCase()) ||
      (f.location || "").toLowerCase().includes(search.toLowerCase()) ||
      (f.challan_number || "").toLowerCase().includes(search.toLowerCase());
    return matchFilter && matchSearch;
  });

  const totalUnpaid = fines.filter((f) => f.status === "Unpaid").reduce((s: number, f: any) => s + f.amount, 0);

  return (
    <AdminLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {/* Image preview lightbox */}
      {previewImage && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90" onClick={() => setPreviewImage(null)}>
          <button className="absolute top-4 right-4 text-white/60 hover:text-white"><X className="w-6 h-6" /></button>
          <img src={previewImage} alt="Violation" className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl" />
        </div>
      )}

      <div className="space-y-5 animate-fade-up">
        <div className="grid grid-cols-3 gap-4">
          {[
            ["Total Fines", fines.length, "text-gray-900 dark:text-white"],
            ["Unpaid", fines.filter((f) => f.status === "Unpaid").length, "text-red-500"],
            ["Total Due", `₹${totalUnpaid.toLocaleString()}`, "text-orange-500"],
          ].map(([l, v, c]) => (
            <div key={l as string} className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 p-4 text-center">
              <p className="text-gray-500 dark:text-white/40 text-xs uppercase tracking-wider">{l}</p>
              <p className={`text-2xl font-bold font-display mt-1 ${c}`}>{v}</p>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 justify-between">
          <div className="flex gap-2 flex-wrap">
            {["all", "Unpaid", "Paid"].map((f) => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${filter === f ? "bg-orange-500/20 border-orange-500/30 text-orange-500" : "bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-500 dark:text-white/50 hover:text-gray-900 dark:hover:text-white"}`}>
                {f === "all" ? "All" : f}
              </button>
            ))}
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 dark:text-white/30" />
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search plate / location..."
                className="pl-8 pr-3 py-1.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400 dark:placeholder:text-white/25 text-xs outline-none focus:border-orange-500/50 w-44" />
            </div>
          </div>
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors">
            <Plus className="w-4 h-4" /> Add Fine by Plate
          </button>
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(5)].map((_, i) => <div key={i} className="h-14 rounded-2xl bg-white/5 border border-white/10 animate-pulse" />)}</div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 overflow-hidden">
            {filtered.length === 0 ? (
              <p className="text-gray-400 dark:text-white/40 text-sm text-center py-10">No fines found</p>
            ) : filtered.map((fine) => (
              <div key={fine.id} className="flex items-center gap-4 px-5 py-4 border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors last:border-0">
                {/* Violation image thumbnail */}
                {fine.violation_image_url ? (
                  <button onClick={() => setPreviewImage(fine.violation_image_url)} className="shrink-0 group">
                    <img src={fine.violation_image_url} alt="violation" className="w-12 h-12 rounded-xl object-cover border border-gray-200 dark:border-white/10 group-hover:border-orange-500/40 transition-colors" />
                  </button>
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center shrink-0">
                    <Image className="w-5 h-5 text-gray-300 dark:text-white/20" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-gray-900 dark:text-white font-mono font-bold text-sm">{fine.vehicle_number}</span>
                    {fine.violation_type && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-500 border border-orange-500/20 font-medium">
                        {fine.violation_type}
                      </span>
                    )}
                    <span className="text-gray-900 dark:text-white font-semibold">₹{fine.amount?.toLocaleString()}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${fine.status === "Paid" ? "bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30" : "bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30"}`}>
                      {fine.status}
                    </span>
                    {fine.user_id && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-blue-500/20 text-blue-500 border border-blue-500/20 flex items-center gap-1">
                        <Bell className="w-3 h-3" /> Notified
                      </span>
                    )}
                  </div>
                  <p className="text-gray-500 dark:text-white/40 text-xs mt-0.5">
                    {fine.location} · {fine.date ? new Date(fine.date).toLocaleDateString("en-IN") : "—"}
                    {fine.challan_number && ` · ${fine.challan_number}`}
                  </p>
                </div>

                <div className="flex gap-2 shrink-0">
                  {fine.violation_image_url && (
                    <button onClick={() => setPreviewImage(fine.violation_image_url)}
                      className="p-1.5 rounded-lg bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-500 dark:text-white/40 hover:text-gray-900 dark:hover:text-white transition-colors">
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button onClick={() => handleToggleStatus(fine)} disabled={updating === fine.id}
                    className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-gray-200 dark:hover:bg-white/10 text-gray-600 dark:text-white/50 hover:text-gray-900 dark:hover:text-white text-xs transition-colors disabled:opacity-50">
                    {updating === fine.id ? <Loader2 className="w-3 h-3 animate-spin" /> : <CreditCard className="w-3 h-3" />}
                    {fine.status === "Paid" ? "Mark Unpaid" : "Mark Paid"}
                  </button>
                  <button onClick={() => handleDelete(fine.id)} disabled={deleting === fine.id}
                    className="p-1.5 rounded-lg bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-500 transition-colors disabled:opacity-50">
                    {deleting === fine.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add Fine Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setShowForm(false)} />
          <div className="relative w-full max-w-md rounded-2xl border border-white/10 shadow-2xl max-h-[90vh] flex flex-col theme-modal">
            <div className="flex items-center justify-between p-5 border-b border-white/10 shrink-0">
              <div>
                <h2 className="text-white font-semibold font-display">Add Fine by Plate Number</h2>
                <p className="text-white/40 text-xs mt-0.5">Upload violation image · Users will be notified automatically</p>
              </div>
              <button onClick={() => setShowForm(false)} className="text-white/40 hover:text-white p-1 rounded-lg hover:bg-white/10"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleAdd} className="overflow-y-auto p-5 space-y-4">
              {/* Violation type — first field */}
              <div className="space-y-1">
                <label className="text-white/50 text-xs uppercase tracking-wider">Violation Type</label>
                <select
                  value={form.violation_type}
                  onChange={(e) => setForm({ ...form, violation_type: e.target.value })}
                  required
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50"
                >
                  <option value="" disabled className="bg-gray-900">Select violation type...</option>
                  <option value="Overspeeding" className="bg-gray-900">🚗 Overspeeding</option>
                  <option value="Signal Jumping" className="bg-gray-900">🚦 Signal Jumping</option>
                  <option value="Wrong Parking" className="bg-gray-900">🅿️ Wrong Parking</option>
                  <option value="No Helmet" className="bg-gray-900">⛑️ No Helmet</option>
                  <option value="No Seatbelt" className="bg-gray-900">🔒 No Seatbelt</option>
                  <option value="Drunk Driving" className="bg-gray-900">🍺 Drunk Driving</option>
                  <option value="Wrong Side Driving" className="bg-gray-900">↩️ Wrong Side Driving</option>
                  <option value="No PUC Certificate" className="bg-gray-900">💨 No PUC Certificate</option>
                  <option value="Overloading" className="bg-gray-900">⚖️ Overloading</option>
                  <option value="Using Mobile While Driving" className="bg-gray-900">📱 Using Mobile While Driving</option>
                  <option value="No Insurance" className="bg-gray-900">📋 No Insurance</option>
                  <option value="Other" className="bg-gray-900">⚠️ Other</option>
                </select>
              </div>

              {/* Number plate */}
              <div className="space-y-1">
                <label className="text-white/50 text-xs uppercase tracking-wider">Vehicle Number Plate</label>
                <input type="text" value={form.vehicle_number}
                  onChange={(e) => setForm({ ...form, vehicle_number: e.target.value.toUpperCase() })}
                  required placeholder="e.g. KA22ME0790"
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50 placeholder:text-white/20 plate-input tracking-widest" />
              </div>

              {/* Violation image upload */}
              <div className="space-y-1">
                <label className="text-white/50 text-xs uppercase tracking-wider">Violation Image</label>
                <label className={`flex flex-col items-center justify-center w-full rounded-xl border-2 border-dashed cursor-pointer transition-colors ${imagePreview ? "border-orange-500/40 bg-orange-500/5" : "border-white/10 bg-white/5 hover:border-orange-500/30 hover:bg-white/8"}`}>
                  {imagePreview ? (
                    <div className="relative w-full">
                      <img src={imagePreview} alt="preview" className="w-full h-40 object-cover rounded-xl" />
                      <button type="button" onClick={(e) => { e.preventDefault(); setImageFile(null); setImagePreview(null); }}
                        className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-black/80 transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-2 py-6">
                      <Upload className="w-8 h-8 text-white/20" />
                      <p className="text-white/40 text-sm">Click to upload violation photo</p>
                      <p className="text-white/20 text-xs">JPG, PNG, WEBP up to 5MB</p>
                    </div>
                  )}
                  <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
              </div>

              <div className="space-y-1">
                <label className="text-white/50 text-xs uppercase tracking-wider">Date</label>
                <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required
                  className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50" />
              </div>
              <div className="space-y-1">
                <label className="text-white/50 text-xs uppercase tracking-wider">Location</label>
                <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required
                  placeholder="e.g. NH-48, Pune" className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50 placeholder:text-white/20" />
              </div>
              <div className="space-y-1">
                <label className="text-white/50 text-xs uppercase tracking-wider">Amount (₹)</label>
                <input type="number" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required
                  placeholder="1500" className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50 placeholder:text-white/20" />
              </div>
              <div className="space-y-1">
                <label className="text-white/50 text-xs uppercase tracking-wider">Challan Number (optional)</label>
                <input type="text" value={form.challan_number} onChange={(e) => setForm({ ...form, challan_number: e.target.value })}
                  placeholder="e.g. CH2024001" className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-white text-sm outline-none focus:border-orange-500/50 placeholder:text-white/20" />
              </div>

              <div className="flex items-center gap-2 px-3 py-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs">
                <Bell className="w-4 h-4 shrink-0" />
                Users who saved this vehicle will receive an instant notification with the violation image
              </div>

              <button type="submit" disabled={saving}
                className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors disabled:opacity-70 flex items-center justify-center gap-2">
                {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading & Notifying...</> : "Add Fine & Notify Users"}
              </button>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default AdminFines;
