import { useState } from "react";
import { Car, User, Calendar, Shield, Download, Share2, Loader2, CheckCircle, Fuel, Hash, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import Drawer from "./Drawer";
import Modal from "./Modal";
import Toast from "./Toast";

interface Vehicle {
  number: string;
  owner: string;
  model: string;
  type: string;
  registrationDate: string;
  status: "Active" | "Expired" | "Blacklisted";
}

const statusConfig = {
  Active: { color: "bg-green-500/20 text-green-400 border-green-500/30", dot: "bg-green-400" },
  Expired: { color: "bg-red-500/20 text-red-400 border-red-500/30", dot: "bg-red-400" },
  Blacklisted: { color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30", dot: "bg-yellow-400" },
};

const VehicleSummaryCard = ({ vehicle }: { vehicle: Vehicle }) => {
  const cfg = statusConfig[vehicle.status];
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [reportModal, setReportModal] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const handleDownload = () => {
    setDownloading(true);
    setTimeout(() => {
      setDownloading(false);
      setDownloaded(true);
      setTimeout(() => { setDownloaded(false); setReportModal(false); setToast("Report downloaded successfully!"); }, 1200);
    }, 2000);
  };

  const handleShare = () => {
    navigator.clipboard?.writeText(`Vehicle: ${vehicle.number} | Owner: ${vehicle.owner} | Status: ${vehicle.status}`);
    setToast("Vehicle info copied to clipboard!");
  };

  return (
    <>
      {toast && <Toast message={toast} type="success" onClose={() => setToast(null)} />}

      <div className="relative rounded-2xl overflow-hidden animate-fade-up cursor-pointer group" onClick={() => setDrawerOpen(true)}>
        <div className="absolute inset-0 bg-gradient-to-br from-[hsl(220,85%,15%)] to-[hsl(220,60%,10%)] border border-white/10 group-hover:border-orange-500/30 transition-colors duration-300" />
        <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />

        <div className="relative p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-5">
              <div className="w-16 h-16 rounded-2xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform duration-300">
                <Car className="w-8 h-8 text-orange-400" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-3 flex-wrap">
                  <h1 className="text-3xl font-bold text-white font-display plate-input tracking-widest">{vehicle.number}</h1>
                  <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${cfg.color}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} animate-pulse`} />
                    {vehicle.status}
                  </span>
                </div>
                <div className="flex flex-wrap gap-4 text-sm text-white/60 mt-2">
                  <span className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-orange-400" />{vehicle.owner}</span>
                  <span className="flex items-center gap-1.5"><Car className="w-3.5 h-3.5 text-orange-400" />{vehicle.model} · {vehicle.type}</span>
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-orange-400" />
                    Registered {new Date(vehicle.registrationDate).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                  </span>
                </div>
                <p className="text-orange-400/60 text-xs mt-1">Click to view full details →</p>
              </div>
            </div>
            <div className="flex gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
              <Button variant="outline" size="sm" onClick={handleShare} className="border-white/10 text-white/70 hover:text-white hover:bg-white/10 gap-2">
                <Share2 className="w-4 h-4" /> Share
              </Button>
              <Button size="sm" onClick={() => setReportModal(true)} className="bg-orange-500 hover:bg-orange-600 text-white gap-2">
                <Download className="w-4 h-4" /> Download Report
              </Button>
            </div>
          </div>
          <div className="mt-5 flex items-center gap-2 px-4 py-2.5 rounded-xl bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 text-sm">
            <Shield className="w-4 h-4 shrink-0" />
            <span>AI Insight: Insurance expiring on <strong>Apr 10, 2025</strong> — renew soon to avoid penalties.</span>
          </div>
        </div>
      </div>

      {/* Vehicle Detail Drawer */}
      <Drawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Vehicle Details">
        <div className="space-y-5">
          <div className="flex items-center gap-4 p-4 rounded-2xl bg-orange-500/10 border border-orange-500/20">
            <div className="w-14 h-14 rounded-xl bg-orange-500/20 border border-orange-500/30 flex items-center justify-center">
              <Car className="w-7 h-7 text-orange-400" />
            </div>
            <div>
              <p className="text-white font-bold text-xl plate-input tracking-widest">{vehicle.number}</p>
              <p className="text-white/50 text-sm">{vehicle.model} · {vehicle.type}</p>
            </div>
          </div>

          {[
            { label: "Owner Name", value: vehicle.owner, icon: <User className="w-4 h-4" /> },
            { label: "Engine Number", value: "ENG••••••7821", icon: <Hash className="w-4 h-4" />, masked: true },
            { label: "Chassis Number", value: "CHS••••••4532", icon: <Hash className="w-4 h-4" />, masked: true },
            { label: "Fuel Type", value: "Diesel", icon: <Fuel className="w-4 h-4" /> },
            { label: "Registration Date", value: new Date(vehicle.registrationDate).toLocaleDateString("en-IN", { dateStyle: "long" }), icon: <Calendar className="w-4 h-4" /> },
            { label: "RTO Office", value: "Pune RTO — MH-12", icon: <MapPin className="w-4 h-4" /> },
            { label: "Vehicle Class", value: "Motor Car (LMV)", icon: <Car className="w-4 h-4" /> },
          ].map((row) => (
            <div key={row.label} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10">
              <div className="flex items-center gap-2 text-white/50 text-sm">
                <span className="text-orange-400">{row.icon}</span>
                {row.label}
              </div>
              <span className={`text-sm font-medium ${row.masked ? "text-white/40 font-mono" : "text-white"}`}>{row.value}</span>
            </div>
          ))}
        </div>
      </Drawer>

      {/* Download Report Modal */}
      <Modal open={reportModal} onClose={() => !downloading && setReportModal(false)} title="Download Report" size="sm">
        <div className="space-y-4">
          {downloading ? (
            <div className="flex flex-col items-center gap-3 py-6">
              <Loader2 className="w-10 h-10 text-orange-400 animate-spin" />
              <p className="text-white font-medium">Generating report...</p>
              <p className="text-white/40 text-sm">Please wait</p>
            </div>
          ) : downloaded ? (
            <div className="flex flex-col items-center gap-3 py-6">
              <CheckCircle className="w-10 h-10 text-green-400" />
              <p className="text-white font-medium">Report Ready!</p>
            </div>
          ) : (
            <>
              <p className="text-white/60 text-sm">Choose how you'd like to export the vehicle report for <span className="text-white font-mono">{vehicle.number}</span></p>
              <div className="space-y-2">
                <button onClick={handleDownload} className="w-full flex items-center gap-3 p-3 rounded-xl bg-orange-500/10 border border-orange-500/20 hover:bg-orange-500/20 transition-colors text-left">
                  <Download className="w-5 h-5 text-orange-400" />
                  <div>
                    <p className="text-white text-sm font-medium">Download PDF</p>
                    <p className="text-white/40 text-xs">Full vehicle report</p>
                  </div>
                </button>
                <button onClick={() => { setReportModal(false); setToast("Share link copied!"); }} className="w-full flex items-center gap-3 p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-left">
                  <Share2 className="w-5 h-5 text-white/50" />
                  <div>
                    <p className="text-white text-sm font-medium">Share via WhatsApp / Email</p>
                    <p className="text-white/40 text-xs">Copy shareable link</p>
                  </div>
                </button>
              </div>
            </>
          )}
        </div>
      </Modal>
    </>
  );
};

export default VehicleSummaryCard;
