import { useState } from "react";
import { CreditCard, CheckCircle, Loader2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import Modal from "./Modal";
import Toast from "./Toast";

interface Fine {
  id: number;
  date: string;
  location: string;
  amount: number;
  status: string;
}

const paymentMethods = ["UPI", "Credit Card", "Debit Card", "Net Banking"];

const FinesSection = ({ fines: initialFines }: { fines: Fine[] }) => {
  const [fines, setFines] = useState(initialFines);
  const [payModal, setPayModal] = useState<Fine | null>(null);
  const [method, setMethod] = useState("UPI");
  const [paying, setPaying] = useState(false);
  const [paid, setPaid] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const handlePay = () => {
    setPaying(true);
    setTimeout(() => {
      setPaying(false);
      setPaid(true);
      setTimeout(() => {
        setFines((prev) => prev.map((f) => f.id === payModal?.id ? { ...f, status: "Paid" } : f));
        setPaid(false);
        setPayModal(null);
        setToast(`₹${payModal?.amount.toLocaleString()} paid successfully!`);
      }, 1500);
    }, 2000);
  };

  const unpaid = fines.filter((f) => f.status === "Unpaid").length;

  return (
    <>
      {toast && <Toast message={toast} type="success" onClose={() => setToast(null)} />}

      <div className="rounded-2xl bg-white dark:bg-white/5 border border-gray-200 dark:border-white/10 animate-fade-up" style={{ animationDelay: "0.35s" }}>
        <div className="p-5 border-b border-gray-200 dark:border-white/10 flex items-center justify-between">
          <div>
            <h2 className="text-gray-900 dark:text-white font-semibold font-display">Fines & Challans</h2>
            <p className="text-gray-500 dark:text-white/40 text-xs mt-0.5">Traffic violation records</p>
          </div>
          {unpaid > 0 && (
            <span className="text-xs bg-red-500/20 text-red-600 dark:text-red-400 px-2.5 py-1 rounded-full border border-red-500/20 font-semibold">
              {unpaid} Unpaid
            </span>
          )}
        </div>
        <div className="p-4 space-y-3">
          {fines.length === 0 && (
            <p className="text-gray-400 dark:text-white/30 text-sm text-center py-4">No fines recorded</p>
          )}
          {fines.map((fine) => (
            <div key={fine.id} className="flex items-center justify-between gap-3 p-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 hover:bg-gray-100 dark:hover:bg-white/8 transition-colors">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-gray-900 dark:text-white text-sm font-medium">₹{fine.amount.toLocaleString()}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold border ${fine.status === "Paid" ? "bg-green-500/20 text-green-600 dark:text-green-400 border-green-500/30" : "bg-red-500/20 text-red-600 dark:text-red-400 border-red-500/30"}`}>
                    {fine.status}
                  </span>
                </div>
                <p className="text-gray-500 dark:text-white/50 text-xs mt-0.5">{fine.location} · {new Date(fine.date).toLocaleDateString("en-IN")}</p>
              </div>
              {fine.status === "Unpaid" && (
                <Button size="sm" onClick={() => { setPayModal(fine); setPaid(false); setPaying(false); }} className="bg-orange-500 hover:bg-orange-600 text-white text-xs gap-1.5 shrink-0">
                  <CreditCard className="w-3.5 h-3.5" /> Pay Now
                </Button>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Payment Modal */}
      <Modal open={!!payModal} onClose={() => !paying && setPayModal(null)} title="Pay Challan" size="sm">
        {payModal && (
          <div className="space-y-4">
            {paid ? (
              <div className="flex flex-col items-center gap-3 py-6">
                <CheckCircle className="w-12 h-12 text-green-500" />
                <p className="text-gray-900 dark:text-white font-semibold text-lg">Payment Successful!</p>
                <p className="text-gray-500 dark:text-white/50 text-sm">₹{payModal.amount.toLocaleString()} paid</p>
              </div>
            ) : (
              <>
                <div className="p-3 rounded-xl bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20 space-y-1">
                  {[
                    ["Amount", `₹${payModal.amount.toLocaleString()}`],
                    ["Location", payModal.location],
                    ["Date", new Date(payModal.date).toLocaleDateString("en-IN")],
                  ].map(([k, v]) => (
                    <div key={k} className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-white/50">{k}</span>
                      <span className="text-gray-900 dark:text-white font-medium">{v}</span>
                    </div>
                  ))}
                </div>
                <div>
                  <p className="text-gray-500 dark:text-white/50 text-xs mb-2 uppercase tracking-wider">Payment Method</p>
                  <div className="grid grid-cols-2 gap-2">
                    {paymentMethods.map((m) => (
                      <button key={m} onClick={() => setMethod(m)}
                        className={`py-2 rounded-xl text-sm font-medium border transition-all ${method === m ? "bg-orange-500/20 border-orange-500/40 text-orange-500" : "bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-600 dark:text-white/50 hover:text-gray-900 dark:hover:text-white"}`}>
                        {m}
                      </button>
                    ))}
                  </div>
                </div>
                <button onClick={handlePay} disabled={paying}
                  className="w-full py-3 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-semibold text-sm transition-colors disabled:opacity-70 flex items-center justify-center gap-2">
                  {paying ? <><Loader2 className="w-4 h-4 animate-spin" /> Processing...</> : `Pay ₹${payModal.amount.toLocaleString()} via ${method}`}
                </button>
              </>
            )}
          </div>
        )}
      </Modal>
    </>
  );
};

export default FinesSection;
