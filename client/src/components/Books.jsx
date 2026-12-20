import { useMemo, useState } from "react";
import { BookOpen, MapPin, Search, Plus, RefreshCw, X, Flag, Layers, LibraryBig, ArrowUpRight } from "lucide-react";
import { Panel, Empty, Field, Modal, SkeletonGrid } from "./ui.jsx";
import { bookLook, fmt, FLOORS, ZONES, SHELVES_PER_ZONE, BAYS_PER_SHELF } from "../utils.js";

const num = (value, fallback = 1) => parseInt(String(value).replace(/\D/g, ""), 10) || fallback;

// A real-looking 3D book that opens slightly when the card is hovered.
function BookCard({ book, onIssue, onReturn, onLocate, onReport, index }) {
  const look = bookLook(book.title);
  const issued = book.status === "Issued";
  return (
    <article className={`book-card fx ${issued ? "is-issued" : ""}`} data-tilt="7"
      style={{ "--c1": look.light, "--c2": look.dark, animationDelay: `${Math.min(index, 12) * 45}ms` }}>
      <div className="book-stage">
        <div className="book3d">
          <div className="book-front">
            <BookOpen size={20} />
            <strong>{book.title}</strong>
            <small>{book.author}</small>
          </div>
          <div className="book-spine-face" />
          <div className="book-pages" />
        </div>
      </div>
      <div className="book-info">
        <div className="book-top">
          <span className={`pill ${issued ? "orange-pill" : "green-pill"}`}>{book.status}</span>
          <span className="category">{book.category}</span>
        </div>
        <h3>{book.title}</h3>
        <p>{book.author}</p>
        <div className="location-tag"><MapPin size={14} /> Floor {book.floor}, Zone {book.zone}, Shelf {book.shelf}, Bay {book.bay}</div>
        <small className="book-meta">{issued ? `Issued to ${book.issuedTo}, due ${fmt(book.dueDate)}` : "Ready to borrow"}</small>
        <div className="book-actions">
          <button className="small-btn" onClick={() => onLocate(book)}><MapPin size={14} /> Locate</button>
          {issued
            ? <button className="small-btn secondary-btn" onClick={() => onReturn(book)}>Return</button>
            : <button className="small-btn solid-btn" onClick={() => onIssue(book)}>Issue</button>}
          <button className="small-btn report-btn" onClick={() => onReport(book)} title="Report a misplaced book"><Flag size={14} /></button>
        </div>
      </div>
    </article>
  );
}

// Interactive floor plan. Pick a floor, hover a shelf to preview its books, click to filter the list.
function ShelfMap({ books, shelfFilter, setShelfFilter }) {
  const [floor, setFloor] = useState("2");
  const [hover, setHover] = useState(null);
  const onFloor = books.filter((b) => b.floor === floor);
  const shelves = (zone) =>
    Array.from({ length: SHELVES_PER_ZONE }, (_, i) => {
      const code = `${zone}${i + 1}`;
      return { code, books: onFloor.filter((b) => b.zone === zone && b.shelf === code) };
    });

  return (
    <Panel title="Interactive shelf map" subtitle="Hover a shelf to preview it. Click to show only its books."
      action={
        <div className="segmented">
          {FLOORS.map((f) => (
            <button key={f} className={floor === f ? "on" : ""} onClick={() => setFloor(f)}>
              <Layers size={14} /> Floor {f}
            </button>
          ))}
        </div>
      }>
      <div className="floor-plan" key={floor}>
        {ZONES.map((zone) => (
          <div className="zone-block" key={zone}>
            <div className="zone-name">Zone {zone}</div>
            <div className="shelf-row">
              {shelves(zone).map((s) => {
                const active = shelfFilter && shelfFilter.floor === floor && shelfFilter.shelf === s.code;
                return (
                  <button key={s.code}
                    className={`shelf-cell ${s.books.length ? "has-books" : ""} ${active ? "active" : ""}`}
                    onMouseEnter={() => setHover({ ...s, zone })} onMouseLeave={() => setHover(null)}
                    onFocus={() => setHover({ ...s, zone })} onBlur={() => setHover(null)}
                    onClick={() => setShelfFilter(active ? null : { floor, shelf: s.code })}>
                    <LibraryBig size={18} />
                    <b>{s.code}</b>
                    <em>{s.books.length}</em>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="shelf-preview" aria-live="polite">
        {hover ? (
          <>
            <b>Shelf {hover.code}, Floor {floor}</b>
            {hover.books.length
              ? <span>{hover.books.map((b) => b.title).join("  ·  ")}</span>
              : <span>No books catalogued on this shelf.</span>}
          </>
        ) : <span>Hover over a shelf to see what is on it.</span>}
      </div>
    </Panel>
  );
}

// Pop-up that walks the reader to the book: floor, zone, shelf, bay.
export function LocateModal({ book, onClose, onReport }) {
  const look = bookLook(book.title);
  const shelfNo = Math.min(num(book.shelf), SHELVES_PER_ZONE);
  const bayNo = Math.min(num(book.bay), BAYS_PER_SHELF);
  const steps = [["Floor", book.floor], ["Zone", book.zone], ["Shelf", book.shelf], ["Bay", book.bay]];
  return (
    <Modal onClose={onClose} label={`Location of ${book.title}`}>
      <div className="locate">
        <div className="locate-head">
          <div className="mini-cover" style={{ background: `linear-gradient(135deg, ${look.light}, ${look.dark})` }}><BookOpen size={22} /></div>
          <div><h3>{book.title}</h3><p>{book.author}</p></div>
          <span className={`pill ${book.status === "Issued" ? "orange-pill" : "green-pill"}`}>{book.status}</span>
        </div>

        <ol className="route">
          {steps.map(([label, value], i) => (
            <li key={label} style={{ animationDelay: `${i * 160}ms` }}>
              <small>{label}</small><strong>{value}</strong>
            </li>
          ))}
        </ol>

        <div className="locate-visuals">
          <div className="zone-mini">
            <small>Zone {book.zone}, Floor {book.floor}</small>
            {Array.from({ length: SHELVES_PER_ZONE }, (_, i) => (
              <div key={i} className={`zone-line ${i + 1 === shelfNo ? "target" : ""}`}>{book.zone}{i + 1}</div>
            ))}
          </div>
          <div className="shelf-drawing">
            <small>Shelf {book.shelf}, Bay {book.bay}</small>
            <div className="bays">
              {Array.from({ length: BAYS_PER_SHELF }, (_, i) => (
                <div key={i} className={`bay ${i + 1 === bayNo ? "target" : ""}`}>
                  {i + 1 === bayNo && <span className="pin" style={{ background: look.light }}><MapPin size={16} /></span>}
                  <em>{i + 1}</em>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="locate-foot">
          <small>{book.status === "Issued" ? `Currently issued to ${book.issuedTo}.` : "Found somewhere else? Let the librarian know."}</small>
          <button className="small-btn report-btn wide" onClick={() => { onClose(); onReport(book); }}><Flag size={14} /> Report wrong location</button>
        </div>
      </div>
    </Modal>
  );
}

export default function Books({
  books, filteredBooks, loading, query, setQuery, loadAll, showBookForm, setShowBookForm,
  bookForm, setBookForm, addBook, busy, checkout, returnBook, onLocate, onReport, shelfFilter, setShelfFilter
}) {
  const [category, setCategory] = useState("All");
  const categories = useMemo(() => ["All", ...new Set(books.map((b) => b.category).filter(Boolean))], [books]);
  const visible = filteredBooks.filter(
    (b) => (category === "All" || b.category === category) &&
      (!shelfFilter || (b.floor === shelfFilter.floor && b.shelf === shelfFilter.shelf))
  );
  const set = (key) => (v) => setBookForm({ ...bookForm, [key]: v });

  return (
    <section className="content">
      <div className="section-intro">
        <div><h2>Library collection</h2><p>Search, issue, return and locate books by physical coordinates.</p></div>
        <button className="primary-btn" onClick={() => setShowBookForm(!showBookForm)}>
          {showBookForm ? <X size={17} /> : <Plus size={17} />} {showBookForm ? "Close form" : "Add a book"}
        </button>
      </div>

      <div className={`collapse ${showBookForm ? "open" : ""}`}>
        <div>
          <form className="panel form-panel" onSubmit={addBook}>
            <div className="panel-heading"><div><h3>Add a new book</h3><p>Enter the details and the shelf it belongs on.</p></div></div>
            <div className="form-grid">
              <Field label="Book title" value={bookForm.title} onChange={set("title")} required />
              <Field label="Author" value={bookForm.author} onChange={set("author")} required />
              <Field label="Category" value={bookForm.category} onChange={set("category")} />
              <Field label="ISBN (optional)" value={bookForm.isbn} onChange={set("isbn")} />
              <Field label="Floor" value={bookForm.floor} onChange={set("floor")} />
              <Field label="Zone" value={bookForm.zone} onChange={set("zone")} />
              <Field label="Shelf" value={bookForm.shelf} onChange={set("shelf")} />
              <Field label="Bay" value={bookForm.bay} onChange={set("bay")} />
            </div>
            <button className="primary-btn" disabled={busy}>Save book</button>
          </form>
        </div>
      </div>

      <div className="toolbar panel fx">
        <div className="search-box grow"><Search size={17} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by book, author, category or shelf" />
        </div>
        <button className="icon-btn" onClick={loadAll} title="Refresh" aria-label="Refresh"><RefreshCw size={17} /></button>
        <span className="result-count">{visible.length} {visible.length === 1 ? "book" : "books"}</span>
      </div>

      <div className="chips">
        {categories.map((c) => (
          <button key={c} className={`chip ${category === c ? "on" : ""}`} onClick={() => setCategory(c)}>{c}</button>
        ))}
        {shelfFilter && (
          <button className="chip on shelf-chip" onClick={() => setShelfFilter(null)}>
            Floor {shelfFilter.floor} · Shelf {shelfFilter.shelf} <X size={13} />
          </button>
        )}
      </div>

      {loading ? <SkeletonGrid /> : (
        <div className="book-grid">
          {visible.map((b, i) => (
            <BookCard key={b._id} book={b} index={i} onIssue={checkout} onReturn={returnBook} onLocate={onLocate} onReport={onReport} />
          ))}
        </div>
      )}
      {!loading && !visible.length && <Empty icon={ArrowUpRight} text="No books found. Clear the filters or add a book to begin." />}

      <ShelfMap books={books} shelfFilter={shelfFilter} setShelfFilter={setShelfFilter} />
    </section>
  );
}
