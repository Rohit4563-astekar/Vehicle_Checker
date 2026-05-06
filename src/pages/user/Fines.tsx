import { useEffect, useState } from "react";
import { CreditCard, CheckCircle, Loader2, X, AlertTriangle, Car, Eye } from "lucide-react";
import { supabase } from "@/lib/supabase";
import UserLayout from "@/components/layout/UserLayout";
import Toast from "@/components/dashboard/Toast";

const PAYMENT_METHODS = ["UPI", "Credit Card", "Debit Card", "Net Banking"];

const razorpayKey = import.meta.env.VITE_RAZORPAY_KEY_ID;
const razorpayReady = razorpayKey && razorpayKey !== "your_razorpay_key_id_here";

// Theme-aware class helpers
const card   = "rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10";
const row    = "flex items-start gap-4 px-5 py-4 border-b border-gray-100 dark:border-white/5 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors last:border-0";
const label  = "text-gray-500 dark:text-white/40 text-xs uppercase tracking-wider";
const val    = "text-gray-900 dark:text-white font-bold font-display mt-1";
const muted  = "text-gray-500 dark:text-white/40 text-xs";
const title  = "text-gray-900 dark:text-white font-mono font-bold text-sm tracking-wider";
const filterBtn = (active: boolean) =>
  `px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors ${
    active
      ? "bg-orange-500/20 border-orange-500/30 text-orange-500"
      : "bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-500 dark:text-white/50 hover:text-gray-900 dark:hover:text-white"
  }`;

const FinesPage = () => {
  const [fines, setFines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "Paid" | "Unpaid">("all");
  const [payModal, setPayModal] = useState<any>(null);
  const [method, setMethod] = useState("UPI");
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);
  const [viewImage, setViewImage] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  const load = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;
    const { data: savedVehicles } = await supabase.from("vehicles").select("number").eq("user_id", user.id);
    if (!savedVehicles || savedVehicles.length === 0) { setLoading(false); return; }
    const numbers = savedVehicles.map((v: any) => v.number);
    const { data: dbFines } = await supabase.from("fines").select("*").in("vehicle_number", numbers).order("created_at", { ascending: false });
    setFines(dbFines || []);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const markPaid = async (fineId: string, amount: number) => {
    const { error } = await supabase.from("fines").update({ status: "Paid" }).eq("id", fineId);
    if (error) { setToast({ msg: "Failed to update payment status.", type: "error" }); return false; }
    setFines((prev) => prev.map((f) => f.id === fineId ? { ...f, status: "Paid" } : f));
    setToast({ msg: `₹${amount.toLocaleString()} paid successfully!`, type: "success" });
    return true;
  };

  const handlePayNow = async (fine: any) => {
    if (razorpayReady) {
      setPaying(true);
      const { loadRazorpay, openRazorpay } = await import("@/lib/razorpay");
      const loaded = await loadRazorpay();
      if (!loaded) { setPaying(false); setToast({ msg: "Failed to load payment gateway.", type: "error" }); return; }
      const { data: { user } } = await supabase.auth.getUser();
      const { data: profile } = await supabase.from("profiles").select("full_name, email").eq("id", user!.id).maybeSingle();
      openRazorpay({
        amount: fine.amount, fineId: fine.id, vehicleNumber: fine.vehicle_number,
        challanNumber: fine.challan_number, userName: profile?.full_name || "User",
        userEmail: profile?.email || user?.email || "",
        onSuccess: async () => { await markPaid(fine.id, fine.amount); setPaying(false); },
        onFailure: (msg) => { setPaying(false); if (msg !== "Payment cancelled.") setToast({ msg, type: "error" }); },
      });
    } else {
      setPayModal(fine); setPaid(false);
    }
  };

  const handleFallbackPay = async () => {
    if (!payModal) return;
    setPaying(true);
    await new Promise((r) => setTimeout(r, 1200));
    const ok = await markPaid(payModal.id, payModal.amount);
    setPaying(false);
    if (ok) { setPaid(true); setTimeout(() => { setPaid(false); setPayModal(null); }, 1800); }
  };

  const filtered = fines.filter((f) => filter === "all" || f.status === filter);
  const unpaidCount = fines.filter((f) => f.status === "Unpaid").length;
  const totalDue = fines.filter((f) => f.status === "Unpaid").reduce((s, f) => s + f.amount, 0);

  return (
    <UserLayout>
      {toast && <Toast message={toast.msg} type={toast.type} onClose={() => setToast(null)} />}

      {viewImage && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90" onClick={() => setViewImage(null)}>
          <button className="absolute top-4 right-4 text-white/60 hover:text-white"><X className="w-6 h-6" /></button>
          <img src={viewImage} alt="Violation" className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl" />
        </div>
      )}

      <div className="space-y-5 animate-fade-up">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            ["Total Fines", fines.length, "text-gray-900 dark:text-white"],
            ["Unpaid", unpaidCount, "text-red-500"],
            ["Total Due", `₹${totalDue.toLocaleString()}`, "text-orange-500"],
          ].map(([l, v, c]) => (
            <div key={l as string} className={`${card} p-4 text-center`}>
              <p className={label}>{l}</p>
              <p className={`text-2xl font-bold font-display mt-1 ${c}`}>{v}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex gap-2">
          {(["all", "Unpaid", "Paid"] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={filterBtn(filter === f)}>
              {f === "all" ? "All" : f}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">{[...Array(4)].map((_, i) => <div key={i} className={`h-16 rounded-2xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 animate-pulse`} />)}</div>
        ) : fines.length === 0 ? (
          <div className={`flex flex-col items-center justify-center py-20 gap-4 ${card} text-center`}>
            <AlertTriangle className="w-12 h-12 text-gray-300 dark:text-white/20" />
            <p className="text-gray-500 dark:text-white/50 font-medium">No fines found</p>
            <p className="text-gray-400 dark:text-white/30 text-sm">Fines issued by admin for your saved vehicles will appear here.</p>
            <a href="/dashboard" className="px-4 py-2 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors">Go to Dashboard →</a>
          </div>
        ) : filtered.length === 0 ? (
          <div className={`flex flex-col items-center justify-center py-12 gap-3 ${card} text-center`}>
            <Car className="w-10 h-10 text-gray-300 dark:text-white/20" />
            <p className="text-gray-500 dark:text-white/50">No {filter.toLowerCase()} fines</p>
          </div>
        ) : (
          <div className={`${card} overflow-hidden`}>
            {filtered.map((fine) => (
              <div key={fine.id} className={row}>
                {fine.violation_image_url ? (
                  <button onClick={() => setViewImage(fine.violation_image_url)} className="shrink-0 group mt-0.5">
                    <img src={fine.violation_image_url} alt="violation" className="w-14 h-14 rounded-xl object-cover border border-gray-200 dark:border-white/10 group-hover:border-orange-500/40 transition-colors" />
                  </button>
                ) : (
                  <div className="w-14 h-14 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-gray-400 dark:text-white/20 text-xs">No img</span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={title}>{fine.vehicle_number}</span>
                    {fine.violation_type && (
                      <span className="text-xs px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-500 border border-orange-500/20 font-medium">{fine.violation_type}</span>
                    )}
                    <span className="text-gray-900 dark:text-white font-semibold">₹{fine.amount?.toLocaleString()}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${fine.status === "Paid" ? "bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30" : "bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30"}`}>
                      {fine.status}
                    </span>
                  </div>
                  <p className={`${muted} mt-0.5`}>
                    {fine.location} · {fine.date ? new Date(fine.date).toLocaleDateString("en-IN") : "—"}
                    {fine.challan_number && ` · ${fine.challan_number}`}
                  </p>
                  {fine.violation_image_url && (
                    <button onClick={() => setViewImage(fine.violation_image_url)} className="text-xs text-orange-500 hover:text-orange-400 mt-1 flex items-center gap-1 transition-colors">
                      <Eye className="w-3 h-3" /> View violation photo
                    </button>
                  )}
                </div>
                {fine.status === "Unpaid" && (
                  <button onClick={() => handlePayNow(fine)} disabled={paying}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-medium transition-colors shrink-0 mt-0.5 disabled:opacity-70">
                    {paying ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <CreditCard className="w-3.5 h-3.5" />}
                    Pay Now
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Payment modal */}
      {payModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => { if (!paying) setPayModal(null); }} />
          <div className="relative w-full max-w-sm rounded-2xl border border-gray-200 dark:border-white/10 shadow-2xl bg-white dark:bg-[hsl(220,85%,8%)]">
            <div className="flex items-center justify-between p-5 border-b border-gray-200 dark:border-white/10">
              <h2 className="text-gray-900 dark:text-white font-semibold font-display">Pay Challan</h2>
              {!paying && !paid && (
                <button onClick={() => setPayModal(null)} className="text-gray-400 dark:text-white/40 hover:text-gray-700 dark:hover:text-white p-1 rounded-lg">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
            <div className="p-5 space-y-4">
              {paid ? (
                <div className="flex flex-col items-center gap-3 py-6">
                  <CheckCircle className="w-12 h-12 text-green-500" />
                  <p className="text-gray-900 dark:text-white font-semibold text-lg">Payment Successful!</p>
                  <p className="text-gray-500 dark:text-white/50 text-sm">₹{payModal.amount?.toLocaleString()} paid</p>
                </div>
              ) : (
                <>
                  <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 space-y-2">
                    {[
                      ["Vehicle", payModal.vehicle_number],
                      ["Violation", payModal.violation_type || "Traffic Violation"],
                      ["Amount", `₹${payModal.amount?.toLocaleString()}`],
                      ["Location", payModal.location],
                      ["Challan No.", payModal.challan_number || "—"],
                    ].map(([k, v]) => (
                      <div key={k} className="flex justify-between text-sm">
                        <span className="text-gray-500 dark:text-white/50">{k}</span>
                        <span className="text-gray-900 dark:text-white font-medium">{v}</span>
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {PAYMENT_METHODS.map((m) => (
                      <button key={m} onClick={() => setMethod(m)}
                        className={`py-2 rounded-xl text-sm font-medium border transition-all ${method === m ? "bg-orange-500/20 border-orange-500/40 text-orange-500" : "bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-600 dark:text-white/50 hover:text-gray-900 dark:hover:text-white"}`}>
                        {m}
                      </button>
                    ))}
                  </div>
                  <button onClick={handleFallbackPay} disabled={paying}
                    className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors disabled:opacity-70 flex items-center justify-center gap-2">
                    {paying ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : `Pay ₹${payModal.amount?.toLocaleString()} via ${method}`}
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </UserLayout>
  );
};

export default FinesPage;
