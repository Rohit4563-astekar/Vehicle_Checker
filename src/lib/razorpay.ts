// Razorpay checkout integration
// Loads the Razorpay script dynamically and opens the payment modal

export const loadRazorpay = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if ((window as any).Razorpay) { resolve(true); return; }
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

interface RazorpayOptions {
  amount: number;          // in paise (₹1 = 100 paise)
  fineId: string;
  vehicleNumber: string;
  challanNumber?: string;
  userName: string;
  userEmail: string;
  onSuccess: () => void;
  onFailure: (msg: string) => void;
}

export const openRazorpay = async (opts: RazorpayOptions) => {
  const loaded = await loadRazorpay();
  if (!loaded) {
    opts.onFailure("Failed to load Razorpay. Check your internet connection.");
    return;
  }

  const keyId = import.meta.env.VITE_RAZORPAY_KEY_ID;
  if (!keyId || keyId === "your_razorpay_key_id_here") {
    opts.onFailure("Razorpay Key ID not configured. Add VITE_RAZORPAY_KEY_ID to your .env file.");
    return;
  }

  const rzp = new (window as any).Razorpay({
    key: keyId,
    amount: opts.amount * 100, // convert ₹ to paise
    currency: "INR",
    name: "VehicleCheck",
    description: `Challan Payment — ${opts.vehicleNumber}${opts.challanNumber ? ` (${opts.challanNumber})` : ""}`,
    image: "/favicon.ico",
    prefill: {
      name: opts.userName,
      email: opts.userEmail,
    },
    theme: { color: "#f97316" },
    handler: () => opts.onSuccess(),
    modal: {
      ondismiss: () => opts.onFailure("Payment cancelled."),
    },
  });

  rzp.open();
};
