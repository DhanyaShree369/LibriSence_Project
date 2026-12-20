import { CheckCircle2, AlertTriangle, X } from "lucide-react";

// Floating notification with a countdown bar. `notice.id` changes on every message,
// which restarts the CSS animation.
export default function Toast({ notice, onClose }) {
  if (!notice.text) return null;
  const Icon = notice.type === "error" ? AlertTriangle : CheckCircle2;
  return (
    <div key={notice.id} className={`toast ${notice.type}`} role="status">
      <Icon size={20} />
      <span>{notice.text}</span>
      <button onClick={onClose} aria-label="Dismiss"><X size={16} /></button>
      <i className="toast-timer" />
    </div>
  );
}
