import { BookOpen, BookCheck, Armchair, AlertTriangle, Search, Clock3, MapPin, LibraryBig } from "lucide-react";
import { Stat, Panel, Empty } from "./ui.jsx";
import { bookLook, fmt } from "../utils.js";

// The signature element: a shelf of book spines built from real books.
// Hover a spine and it slides out; click it to see where the book lives.
function SpineShelf({ books, onLocate }) {
  const shown = books.slice(0, 14);
  return (
    <div className="spine-shelf">
      <div className="spines">
        {shown.map((b) => {
          const look = bookLook(b.title);
          return (
            <button key={b._id} className={`spine ${b.status === "Issued" ? "issued" : ""}`}
              style={{ "--h": `${look.height}px`, "--w": `${look.width}px`, "--c1": look.light, "--c2": look.dark }}
              onClick={() => onLocate(b)} aria-label={`${b.title}, shelf ${b.shelf}`}>
              <span className="spine-title">{b.title}</span>
              <span className="spine-tip"><b>{b.title}</b><small>Shelf {b.shelf} · {b.status}</small></span>
            </button>
          );
        })}
        {!shown.length && <p className="spines-empty">Add books and they will appear on this shelf.</p>}
      </div>
      <div className="plank" />
    </div>
  );
}

export default function Dashboard({ books, desks, bookings, stats, query, setQuery, filteredBooks, setTab, onLocate, student }) {
  const free = desks.filter((d) => d.available).length;
  return (
    <section className="content">
      <div className="hero">
        <div className="hero-copy">
          <h2>Find the shelf.<br />Take the seat.</h2>
          <p>Welcome back, {student || "reader"}. Look up where a book lives, then reserve a desk close to it.</p>
          <div className="hero-actions">
            <button className="primary-btn" onClick={() => setTab("Books & Shelves")}><BookOpen size={17} /> Browse the collection</button>
            <button className="ghost-btn" onClick={() => setTab("Study Desks")}><Armchair size={17} /> Reserve a desk</button>
          </div>
        </div>
        <SpineShelf books={books} onLocate={onLocate} />
      </div>

      <div className="stats-grid">
        <Stat icon={BookOpen} label="Total books" value={stats.totalBooks} tone="gold" />
        <Stat icon={BookCheck} label="Available books" value={stats.availableBooks} tone="mint"
          ratio={stats.totalBooks ? stats.availableBooks / stats.totalBooks : 0} />
        <Stat icon={Armchair} label="Study desks" value={stats.totalDesks} tone="violet" />
        <Stat icon={AlertTriangle} label="Open misplaced reports" value={stats.openReports} tone="rose" />
      </div>

      <div className="two-col">
        <Panel title="Quick book search" subtitle="Find a book and its shelf in one step."
          action={<button className="text-btn" onClick={() => setTab("Books & Shelves")}>View all books</button>}>
          <div className="search-box"><Search size={17} />
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search title, author or shelf" />
          </div>
          <div className="quick-list">
            {filteredBooks.slice(0, 4).map((b) => {
              const look = bookLook(b.title);
              return (
                <button key={b._id} className="quick-book" onClick={() => onLocate(b)}>
                  <span className="quick-swatch" style={{ background: `linear-gradient(135deg, ${look.light}, ${look.dark})` }}><BookOpen size={16} /></span>
                  <span className="quick-text"><b>{b.title}</b><small>{b.author}</small></span>
                  <span className="quick-location"><MapPin size={13} />{b.shelf}</span>
                </button>
              );
            })}
          </div>
          {!filteredBooks.length && <Empty icon={Search} text="No books match your search." />}
        </Panel>

        <Panel title="Study space right now" subtitle="Availability for your selected two-hour slot."
          action={<button className="text-btn" onClick={() => setTab("Study Desks")}>Open floor plan</button>}>
          <div className="mini-desk-grid">
            {desks.slice(0, 12).map((d, i) => (
              <div key={d.code} style={{ animationDelay: `${i * 35}ms` }}
                className={`mini-desk ${d.available ? "free" : "taken"}`} title={`${d.code}: ${d.available ? "Available" : "Reserved"}`}>
                {d.code}
              </div>
            ))}
          </div>
          {!desks.length && <Empty icon={Armchair} text="No desks loaded yet." />}
          <div className="legend">
            <span><i className="dot free-dot" /> Available ({free})</span>
            <span><i className="dot taken-dot" /> Reserved ({desks.length - free})</span>
          </div>
          <div className="small-note"><Clock3 size={15} /> Two-hour slots, no overlapping bookings.</div>
        </Panel>
      </div>

      <Panel title="Recent reservations" subtitle="Latest desk bookings in the system."
        action={<button className="text-btn" onClick={() => setTab("Study Desks")}>Manage desks</button>}>
        {bookings.slice(0, 5).map((b) => (
          <div className="list-line" key={b._id}>
            <div className="list-icon"><Armchair size={17} /></div>
            <div className="line-main"><b>{b.deskCode}</b><small>{b.studentName}</small></div>
            <span className="line-date">{fmt(b.start)}</span>
            <span className="pill blue-pill">Booked</span>
          </div>
        ))}
        {!bookings.length && <Empty icon={LibraryBig} text="No reservations yet. Pick a desk to make the first one." />}
      </Panel>
    </section>
  );
}
