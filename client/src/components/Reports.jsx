import { useState } from "react";
import { AlertTriangle, ArrowRight, CheckCircle2, Send } from "lucide-react";
import { Panel, Empty, Field } from "./ui.jsx";
import { fmt, locationText } from "../utils.js";

export default function Reports({ books, reports, selectedBook, setSelectedBook, foundLocation, setFoundLocation, submitReport, resolveReport }) {
  const [filter, setFilter] = useState("Open");
  const open = reports.filter((r) => r.status === "Open").length;
  const shown = reports.filter((r) => filter === "All" || r.status === filter);
  return (
    <section className="content">
      <div className="section-intro">
        <div><h2>Misplaced-book reports</h2><p>Tell the librarian where a book was really found.</p></div>
        <span className="pill orange-pill">{open} open {open === 1 ? "report" : "reports"}</span>
      </div>

      <form className="panel fx report-form" onSubmit={submitReport}>
        <div className="panel-heading"><div><h3>Submit a location discrepancy</h3><p>Help the librarian put returned books back where they belong.</p></div></div>
        <div className="form-grid">
          <div className="field span-2"><label>Book</label>
            <select value={selectedBook} onChange={(e) => setSelectedBook(e.target.value)} required>
              <option value="">Select a book</option>
              {books.map((b) => <option key={b._id} value={b._id}>{b.title} (expected: {locationText(b)})</option>)}
            </select>
          </div>
          <Field span label="Where you actually found it" value={foundLocation} onChange={setFoundLocation}
            placeholder="Example: Floor 2, Zone B, Shelf B4, Bay 2" required />
        </div>
        <button className="primary-btn"><Send size={16} /> Submit report</button>
      </form>

      <Panel title="Librarian queue" subtitle="Review reports and mark them resolved."
        action={
          <div className="segmented">
            {["Open", "Resolved", "All"].map((f) => <button key={f} className={filter === f ? "on" : ""} onClick={() => setFilter(f)}>{f}</button>)}
          </div>
        }>
        {shown.map((r) => (
          <div className={`report-card ${r.status === "Resolved" ? "done" : ""}`} key={r._id}>
            <div className="report-symbol">{r.status === "Open" ? <AlertTriangle size={19} /> : <CheckCircle2 size={19} />}</div>
            <div className="report-details">
              <b>{r.bookTitle}</b>
              <div className="compare-locations">
                <span className="expected"><small>Expected</small>{r.expectedLocation}</span>
                <ArrowRight className="swap-arrow" size={18} />
                <span className="found"><small>Found</small>{r.foundLocation}</span>
              </div>
              <small>Reported by {r.reporter} on {fmt(r.createdAt)}</small>
            </div>
            <div className="report-action">
              <span className={`pill ${r.status === "Open" ? "orange-pill" : "green-pill"}`}>{r.status}</span>
              {r.status === "Open" && <button className="small-btn solid-btn" onClick={() => resolveReport(r._id)}>Mark resolved</button>}
            </div>
          </div>
        ))}
        {!shown.length && <Empty icon={CheckCircle2} text={filter === "Open" ? "No open reports. Every book is where it should be." : "No reports to show."} />}
      </Panel>
    </section>
  );
}
