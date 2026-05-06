import { useEffect, useState } from "react";
import { CheckCircle, AlertTriangle, X } from "lucide-react";

export type ToastType = "success" | "error" | "info";

interface ToastProps {
  message: string;
  type?: ToastType;
  onClose: () => void;
}

const icons = {
  success: <CheckCircle className="w-4 h-4 text-green-400" />,
  error: <AlertTriangle className="w-4 h-4 text-red-400" />,
  info: <AlertTriangle className="w-4 h-4 text-orange-400" />,
};

const colors = {
  success: "bg-green-500/15 border-green-500/30 text-green-300",
  error: "bg-red-500/15 border-red-500/30 text-red-300",
  info: "bg-orange-500/15 border-orange-500/30 text-orange-300",
};

const Toast = ({ message, type = "success", onClose }: ToastProps) => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    setVisible(true);
    const t = setTimeout(() => { setVisible(false); setTimeout(onClose, 300); }, 3000);
    return () => clearTimeout(t);
  }, [onClose]);

  return (
    <div className={`fixed top-20 right-4 z-[100] flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-xl shadow-xl transition-all duration-300 ${colors[type]} ${visible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}`}>
      {icons[type]}
      <span className="text-sm font-medium">{message}</span>
      <button onClick={() => { setVisible(false); setTimeout(onClose, 300); }} className="ml-1 opacity-60 hover:opacity-100">
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export default Toast;
