import { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, X } from "lucide-react";
import "./toast.css";

export default function ToastViewport() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const onToast = (event) => {
      const id = `${Date.now()}-${Math.random()}`;
      const item = { id, type: event.detail?.type || "success", message: event.detail?.message || "Completed." };
      setItems((current) => [...current, item].slice(-4));
      window.setTimeout(() => setItems((current) => current.filter((toast) => toast.id !== id)), 4200);
    };
    window.addEventListener("dts:toast", onToast);
    return () => window.removeEventListener("dts:toast", onToast);
  }, []);

  return <div className="dts-toast-stack" aria-live="polite" aria-atomic="false">
    {items.map((item) => <div className={`dts-toast dts-toast-${item.type}`} key={item.id} role={item.type === "error" ? "alert" : "status"}>
      {item.type === "error" ? <AlertCircle size={19}/> : <CheckCircle2 size={19}/>}<span>{item.message}</span>
      <button type="button" aria-label="Dismiss message" onClick={() => setItems((current) => current.filter((toast) => toast.id !== item.id))}><X size={16}/></button>
    </div>)}
  </div>;
}
