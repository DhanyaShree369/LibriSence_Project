import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import { LayoutDashboard, BookOpen, Armchair, AlertTriangle, Search } from "lucide-react";

import { API, today, defaultTime, toISO } from "./utils.js";
import useInteractiveFX from "./hooks/useInteractiveFX.js";
import ParticleBackground from "./components/ParticleBackground.jsx";
import Sidebar from "./components/Sidebar.jsx";
import Toast from "./components/Toast.jsx";
import CommandPalette from "./components/CommandPalette.jsx";
import Dashboard from "./components/Dashboard.jsx";
import Books, { LocateModal } from "./components/Books.jsx";
import Desks from "./components/Desks.jsx";
import Reports from "./components/Reports.jsx";

const EMPTY_BOOK = { title: "", author: "", category: "General", floor: "1", zone: "A", shelf: "A1", bay: "1", isbn: "" };
const NAV = [
  ["Dashboard", LayoutDashboard], ["Books & Shelves", BookOpen],
  ["Study Desks", Armchair], ["Misplaced Reports", AlertTriangle]
];

export default function App() {
  // ---------- data from the API ----------
  const [books, setBooks] = useState([]);
  const [desks, setDesks] = useState([]);
  const [reports, setReports] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [stats, setStats] = useState({});

  // ---------- UI state ----------
  const [tab, setTab] = useState("Dashboard");
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(true);
  const [query, setQuery] = useState("");
  const [student, setStudent] = useState("Student");
  const [date, setDate] = useState(today());
  const [time, setTime] = useState(defaultTime());
  const [selectedDesk, setSelectedDesk] = useState("");
  const [selectedBook, setSelectedBook] = useState("");
  const [foundLocation, setFoundLocation] = useState("");
  const [notice, setNotice] = useState({ id: 0, type: "", text: "" });
  const [busy, setBusy] = useState(false);
  const [showBookForm, setShowBookForm] = useState(false);
  const [bookForm, setBookForm] = useState(EMPTY_BOOK);
  const [locateBook, setLocateBook] = useState(null);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shelfFilter, setShelfFilter] = useState(null);
  const [burst, setBurst] = useState(0);
  const noticeTimer = useRef(0);

  useInteractiveFX();

  const startISO = useMemo(() => {
    try { return toISO(date, time); } catch { return ""; }
  }, [date, time]);
  const endISO = useMemo(
    () => (startISO ? new Date(new Date(startISO).getTime() + 2 * 60 * 60 * 1000).toISOString() : ""),
    [startISO]
  );

  const flash = (text, type = "success") => {
    window.clearTimeout(noticeTimer.current);
    setNotice({ id: Date.now(), text, type });
    noticeTimer.current = window.setTimeout(() => setNotice({ id: 0, text: "", type: "" }), 4500);
  };

  async function loadAll() {
    try {
      const [b, d, r, bk, s] = await Promise.all([
        axios.get(`${API}/books`),
        axios.get(`${API}/desks`, { params: { start: startISO, end: endISO } }),
        axios.get(`${API}/reports`),
        axios.get(`${API}/bookings`),
        axios.get(`${API}/dashboard`)
      ]);
      setBooks(b.data); setDesks(d.data); setReports(r.data); setBookings(bk.data); setStats(s.data);
      setOnline(true);
    } catch (error) {
      setOnline(false);
      flash(error.response?.data?.message || "Cannot connect to backend. Check that the server terminal is running.", "error");
    }
  }

  useEffect(() => {
    (async () => {
      try {
        await axios.post(`${API}/seed`);
        await loadAll();
      } catch (error) {
        setOnline(false);
        flash(error.response?.data?.message || "Backend/database connection failed. Check server/.env and server terminal.", "error");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  useEffect(() => { loadAll(); }, [startISO, endISO]);

  // Ctrl/Cmd + K opens the command palette from anywhere.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setPaletteOpen((o) => !o); }
      if (e.key === "Escape") setLocateBook(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const filteredBooks = books.filter((b) =>
    `${b.title} ${b.author} ${b.category} ${b.shelf}`.toLowerCase().includes(query.toLowerCase())
  );

  // ---------- actions (same API calls as before) ----------
  async function addBook(e) {
    e.preventDefault();
    setBusy(true);
    try {
      await axios.post(`${API}/books`, bookForm);
      setBookForm(EMPTY_BOOK);
      setShowBookForm(false); flash("Book added successfully."); await loadAll();
    } catch (error) { flash(error.response?.data?.message || "Could not add book.", "error"); }
    finally { setBusy(false); }
  }

  async function checkout(book) {
    const due = new Date(); due.setDate(due.getDate() + 14);
    try {
      await axios.patch(`${API}/books/${book._id}/checkout`, { studentName: student, dueDate: due.toISOString() });
      flash(`"${book.title}" issued to ${student}.`); await loadAll();
    } catch (error) { flash(error.response?.data?.message || "Issue failed.", "error"); }
  }

  async function returnBook(book) {
    try {
      await axios.patch(`${API}/books/${book._id}/return`);
      flash(`"${book.title}" returned successfully.`); await loadAll();
    } catch (error) { flash(error.response?.data?.message || "Return failed.", "error"); }
  }

  async function reserveDesk() {
    if (!selectedDesk) return flash("Select an available desk first.", "error");
    if (new Date(startISO) <= new Date()) return flash("Choose a future start time.", "error");
    setBusy(true);
    try {
      await axios.post(`${API}/bookings`, { deskCode: selectedDesk, studentName: student, start: startISO, end: endISO });
      flash(`${selectedDesk} reserved for ${student} for two hours.`);
      setBurst(Date.now());
      window.setTimeout(() => setBurst(0), 1900);
      setSelectedDesk(""); await loadAll();
    } catch (error) { flash(error.response?.data?.message || "Reservation failed.", "error"); await loadAll(); }
    finally { setBusy(false); }
  }

  async function submitReport(e) {
    e.preventDefault();
    if (!selectedBook) return flash("Select a book.", "error");
    try {
      await axios.post(`${API}/reports`, { bookId: selectedBook, foundLocation, reporter: student });
      setFoundLocation(""); setSelectedBook(""); flash("Misplaced-book report submitted to the librarian."); await loadAll();
    } catch (error) { flash(error.response?.data?.message || "Report failed.", "error"); }
  }

  async function resolveReport(id) {
    try {
      await axios.patch(`${API}/reports/${id}/resolve`);
      flash("Report marked as resolved."); await loadAll();
    } catch (error) { flash(error.response?.data?.message || "Could not update report.", "error"); }
  }

  // ---------- small helpers passed down ----------
  const reportBook = (book) => { setSelectedBook(book._id); setTab("Misplaced Reports"); };
  const openAddBook = useCallback(() => { setTab("Books & Shelves"); setShowBookForm(true); }, []);
  const badges = { "Misplaced Reports": stats.openReports || 0 };

  return (
    <div className="app-shell">
      <ParticleBackground />
      <div className="aurora" aria-hidden="true" />
      <div className="cursor-glow" aria-hidden="true" />

      <Sidebar nav={NAV} tab={tab} setTab={setTab} badges={badges} online={online} />

      <main className="main">
        <header className="topbar">
          <div><div className="crumb">Library management</div><h1 key={tab}>{tab}</h1></div>
          <div className="topbar-right">
            <button className="palette-trigger" onClick={() => setPaletteOpen(true)}>
              <Search size={16} /> <span>Search or jump to</span> <kbd>Ctrl K</kbd>
            </button>
            <label className="user-area" htmlFor="studentName">
              <span className="avatar">{(student || "?").trim().charAt(0).toUpperCase() || "?"}</span>
              <input id="studentName" value={student} onChange={(e) => setStudent(e.target.value)} placeholder="Your name" />
            </label>
          </div>
        </header>

        <div className="page" key={tab}>
          {tab === "Dashboard" && (
            <Dashboard books={books} desks={desks} bookings={bookings} stats={stats} query={query} setQuery={setQuery}
              filteredBooks={filteredBooks} setTab={setTab} onLocate={setLocateBook} student={student} />
          )}
          {tab === "Books & Shelves" && (
            <Books books={books} filteredBooks={filteredBooks} loading={loading} query={query} setQuery={setQuery}
              loadAll={loadAll} showBookForm={showBookForm} setShowBookForm={setShowBookForm}
              bookForm={bookForm} setBookForm={setBookForm} addBook={addBook} busy={busy}
              checkout={checkout} returnBook={returnBook} onLocate={setLocateBook} onReport={reportBook}
              shelfFilter={shelfFilter} setShelfFilter={setShelfFilter} />
          )}
          {tab === "Study Desks" && (
            <Desks desks={desks} bookings={bookings} date={date} setDate={setDate} time={time} setTime={setTime}
              endISO={endISO} loadAll={loadAll} selectedDesk={selectedDesk} setSelectedDesk={setSelectedDesk}
              reserveDesk={reserveDesk} busy={busy} student={student} burst={burst} />
          )}
          {tab === "Misplaced Reports" && (
            <Reports books={books} reports={reports} selectedBook={selectedBook} setSelectedBook={setSelectedBook}
              foundLocation={foundLocation} setFoundLocation={setFoundLocation}
              submitReport={submitReport} resolveReport={resolveReport} />
          )}
        </div>

        <footer>LibriSense · Smart Micro-Location &amp; Real-Time Desk &amp; Book Tracking System</footer>
      </main>

      {locateBook && <LocateModal book={locateBook} onClose={() => setLocateBook(null)} onReport={reportBook} />}
      <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} nav={NAV} books={books}
        onNavigate={setTab} onLocate={setLocateBook} onAddBook={openAddBook} onRefresh={loadAll} />
      <Toast notice={notice} onClose={() => setNotice({ id: 0, text: "", type: "" })} />
    </div>
  );
}
