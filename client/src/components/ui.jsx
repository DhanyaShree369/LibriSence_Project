import { X } from "lucide-react";
import useCountUp from "../hooks/useCountUp.js";

// Small reusable building blocks shared by every screen.

export function Stat({ icon: Icon, label, value, tone, ratio }) {
  const shown = useCountUp(value);
  return (
    <div className={`stat-card fx tone-${tone}`} data-tilt="10">
      <div className="stat-icon"><Icon size={22} /></div>
      <div className="stat-body">
        <strong>{shown}</strong>
        <span>{label}</span>
        {ratio !== undefined && (
          <div className="stat-bar"><i style={{ width: `${Math.round(Math.min(ratio, 1) * 100)}%` }} /></div>
        )}
      </div>
    </div>
  );
}

export function Empty({ text, icon: Icon }) {
  return (
    <div className="empty-state">
      {Icon && <Icon size={30} />}
      <p>{text}</p>
    </div>
  );
}

export function Field({ label, value, onChange, required = false, placeholder = "", span }) {
  return (
    <div className={`field ${span ? "span-2" : ""}`}>
      <label>{label}</label>
      <input value={value} onChange={(e) => onChange(e.target.value)} required={required} placeholder={placeholder} />
    </div>
  );
}

export function Panel({ title, subtitle, action, children, className = "" }) {
  return (
    <section className={`panel fx ${className}`}>
      {(title || action) && (
        <div className="panel-heading">
          <div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function SkeletonGrid({ count = 6 }) {
  return (
    <div className="book-grid">
      {Array.from({ length: count }, (_, i) => <div key={i} className="skeleton" style={{ animationDelay: `${i * 80}ms` }} />)}
    </div>
  );
}

// Full-screen overlay used by the book locator.
export function Modal({ onClose, children, label }) {
  return (
    <div className="modal-backdrop" onClick={onClose} role="presentation">
      <div className="modal" role="dialog" aria-modal="true" aria-label={label} onClick={(e) => e.stopPropagation()}>
        <button className="icon-btn modal-close" onClick={onClose} aria-label="Close"><X size={18} /></button>
        {children}
      </div>
    </div>
  );
}

// Celebration shown after a desk is reserved. Pure CSS, removed after ~1.8s by the parent.
export function Burst() {
  const pieces = Array.from({ length: 28 }, (_, i) => {
    const angle = (i / 28) * Math.PI * 2;
    const dist = 90 + (i % 5) * 28;
    return { x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, c: ["#f3b94d", "#46e0ff", "#ff6f91", "#4fe3b0", "#8b7bff"][i % 5], d: (i % 4) * 40 };
  });
  return (
    <div className="burst" aria-hidden="true">
      {pieces.map((p, i) => (
        <i key={i} style={{ "--x": `${p.x}px`, "--y": `${p.y}px`, background: p.c, animationDelay: `${p.d}ms` }} />
      ))}
    </div>
  );
}
