import { useState } from "react";
import { FileText, Shield, Wind, AlertTriangle, Wrench, ExternalLink } from "lucide-react";
import Modal from "./Modal";

interface StatusItem {
  label: string;
  status: string;
  expiry: string;
  icon: React.ReactNode;
  color: "green" | "red" | "yellow";
  detail: {
    company?: string;
    policyNumber?: string;
    rtoCode?: string;
    amount?: string;
    note?: string;
  };
}

const colorMap = {
  green: { bg: "bg-green-500/10", border: "border-green-500/20", badge: "bg-green-500/20 text-green-600 dark:text-green-400", icon: "text-green-600 dark:text-green-400", dot: "bg-green-500", modal: "border-green-500/30 bg-green-500/10" },
  red:   { bg: "bg-red-500/10",   border: "border-red-500/20",   badge: "bg-red-500/20 text-red-600 dark:text-red-400",     icon: "text-red-600 dark:text-red-400",     dot: "bg-red-500",   modal: "border-red-500/30 bg-red-500/10"   },
  yellow:{ bg: "bg-yellow-500/10",border: "border-yellow-500/20",badge: "bg-yellow-500/20 text-yellow-700 dark:text-yellow-400",icon:"text-yellow-700 dark:text-yellow-400",dot:"bg-yellow-500",modal:"border-yellow-500/30 bg-yellow-500/10"},
};

const StatusCard = ({ item, onClick }: { item: StatusItem; onClick: () => void }) => {
  const c = colorMap[item.color];
  return (
    <div onClick={onClick} className={`rounded-2xl p-5 border backdrop-blur-sm hover-lift cursor-pointer hover:scale-[1.02] transition-transform duration-200 ${c.bg} ${c.border}`}>
      <div className="flex items-start justify-between mb-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${c.bg} border ${c.border}`}>
          <span className={c.icon}>{item.icon}</span>
        </div>
        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 ${c.badge}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
          {item.status}
        </span>
      </div>
      <p className="text-gray-600 dark:text-white/50 text-xs font-medium uppercase tracking-wider">{item.label}</p>
      <p className="text-gray-900 dark:text-white text-sm mt-1">Expires: <span className="text-gray-600 dark:text-white/70">{item.expiry}</span></p>
      <p className="text-gray-400 dark:text-white/30 text-xs mt-2 flex items-center gap-1"><ExternalLink className="w-3 h-3" /> View details</p>
    </div>
  );
};

const StatusGrid = ({ vehicle }: { vehicle: any }) => {
  const [activeModal, setActiveModal] = useState<string | null>(null);

  const items: StatusItem[] = [
    {
      label: "RC Status", status: vehicle.rc.status, expiry: vehicle.rc.expiry,
      icon: <FileText className="w-5 h-5" />, color: "green",
      detail: { rtoCode: "MH-12 Pune", policyNumber: "RC2021MH12AB1234", note: "Valid for 10 years from registration" },
    },
    {
      label: "Insurance", status: vehicle.insurance.status, expiry: vehicle.insurance.expiry,
      icon: <Shield className="w-5 h-5" />, color: "yellow",
      detail: { company: "New India Assurance", policyNumber: "NIA/2024/MH/00123", amount: "₹12,500/year" },
    },
    {
      label: "PUC / Pollution", status: vehicle.puc.status, expiry: vehicle.puc.expiry,
      icon: <Wind className="w-5 h-5" />, color: "red",
      detail: { note: "Certificate expired. Visit nearest PUC center to renew.", amount: "₹100 approx." },
    },
    {
      label: "Pending Fines", status: `${vehicle.pendingFines} Pending`, expiry: "Action required",
      icon: <AlertTriangle className="w-5 h-5" />, color: vehicle.pendingFines > 0 ? "red" : "green",
      detail: { amount: "₹3,500 total", note: "2 unpaid challans. Pay to avoid license suspension." },
    },
    {
      label: "Fitness Certificate", status: vehicle.fitness.status, expiry: vehicle.fitness.expiry,
      icon: <Wrench className="w-5 h-5" />, color: "green",
      detail: { rtoCode: "MH-12 Pune", note: "Next renewal due Jun 2026" },
    },
  ];

  const active = items.find((i) => i.label === activeModal);

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4 animate-fade-up" style={{ animationDelay: "0.1s" }}>
        {items.map((item) => (
          <StatusCard key={item.label} item={item} onClick={() => setActiveModal(item.label)} />
        ))}
      </div>

      {active && (
        <Modal open={!!activeModal} onClose={() => setActiveModal(null)} title={active.label} size="sm">
          <div className="space-y-4">
            <div className={`flex items-center gap-3 p-3 rounded-xl border ${colorMap[active.color].modal}`}>
              <span className={colorMap[active.color].icon}>{active.icon}</span>
              <div>
                <p className={`text-sm font-semibold ${colorMap[active.color].badge.split(" ")[1]}`}>{active.status}</p>
                <p className="text-white/50 text-xs">Expires: {active.expiry}</p>
              </div>
            </div>
            <div className="space-y-2">
              {active.detail.company && <Row label="Company" value={active.detail.company} />}
              {active.detail.policyNumber && <Row label="Policy / Cert No." value={active.detail.policyNumber} />}
              {active.detail.rtoCode && <Row label="RTO" value={active.detail.rtoCode} />}
              {active.detail.amount && <Row label="Amount" value={active.detail.amount} />}
              {active.detail.note && (
                <div className="p-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-gray-600 dark:text-white/60 text-xs">{active.detail.note}</div>
              )}
            </div>
            {(active.color === "red" || active.color === "yellow") && (
              <button className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold transition-colors">
                Renew Now →
              </button>
            )}
          </div>
        </Modal>
      )}
    </>
  );
};

const Row = ({ label, value }: { label: string; value: string }) => (
  <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10">
    <span className="text-gray-500 dark:text-white/50 text-sm">{label}</span>
    <span className="text-gray-900 dark:text-white text-sm font-medium">{value}</span>
  </div>
);

export default StatusGrid;
