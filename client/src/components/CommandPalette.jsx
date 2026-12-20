import { useEffect, useMemo, useRef, useState } from "react";
import { Search, BookOpen, CornerDownLeft, Plus, RefreshCw } from "lucide-react";

// Ctrl/Cmd + K launcher: jump to any screen, run an action or locate a book.
export default function CommandPalette({ open, onClose, nav, books, onNavigate, onLocate, onAddBook, onRefresh }) {
  const [q, setQ] = useState("");
  const [index, setIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) { setQ(""); setIndex(0); setTimeout(() => inputRef.current?.focus(), 30); }
  }, [open]);

  const items = useMemo(() => {
    const term = q.trim().toLowerCase();
    const screens = nav.map(([name, Icon]) => ({ key: `go-${name}`, label: `Go to ${name}`, Icon, run: () => onNavigate(name) }));
    const actions = [
      { key: "add", label: "Add a new book", Icon: Plus, run: onAddBook },
      { key: "refresh", label: "Refresh library data", Icon: RefreshCw, run: onRefresh }
    ];
    const found = books
      .filter((b) => term && `${b.title} ${b.author} ${b.category} ${b.shelf}`.toLowerCase().includes(term))
      .slice(0, 6)
      .map((b) => ({ key: b._id, label: b.title, hint: `${b.author} — Shelf ${b.shelf}`, Icon: BookOpen, run: () => onLocate(b) }));
    const base = [...screens, ...actions].filter((i) => !term || i.label.toLowerCase().includes(term));
    return [...found, ...base];
  }, [q, nav, books, onNavigate, onLocate, onAddBook, onRefresh]);

  useEffect(() => setIndex(0), [q]);

  if (!open) return null;

  const run = (item) => { onClose(); item?.run(); };
  const onKey = (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setIndex((i) => (i + 1) % Math.max(items.length, 1)); }
    if (e.key === "ArrowUp") { e.preventDefault(); setIndex((i) => (i - 1 + items.length) % Math.max(items.length, 1)); }
    if (e.key === "Enter") run(items[index]);
    if (e.key === "Escape") onClose();
  };

  return (
    <div className="modal-backdrop top" onClick={onClose} role="presentation">
      <div className="palette" role="dialog" aria-label="Command palette" onClick={(e) => e.stopPropagation()}>
        <div className="palette-input">
          <Search size={18} />
          <input ref={inputRef} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey}
            placeholder="Search a book, author, shelf or action" />
          <kbd>Esc</kbd>
        </div>
        <ul>
          {items.map((item, i) => (
            <li key={item.key}>
              <button className={i === index ? "hot" : ""} onMouseEnter={() => setIndex(i)} onClick={() => run(item)}>
                <item.Icon size={17} />
                <span>{item.label}{item.hint && <small>{item.hint}</small>}</span>
                {i === index && <CornerDownLeft size={15} />}
              </button>
            </li>
          ))}
          {!items.length && <li className="palette-empty">Nothing matches “{q}”.</li>}
        </ul>
      </div>
    </div>
  );
}
