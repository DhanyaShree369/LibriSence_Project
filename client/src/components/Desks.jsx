import { Armchair, Zap, Clock3, CalendarDays, RefreshCw, CheckCircle2 } from "lucide-react";
import { Panel, Empty, Burst } from "./ui.jsx";
import { today, fmt, timeOnly } from "../utils.js";

const QUICK_TIMES = ["09:00", "11:00", "14:00", "16:00", "18:00"];
const DAY_START = 8 * 60;   // timeline runs 08:00 to 22:00
const DAY_SPAN = 14 * 60;

function SlotTimeline({ time }) {
  const [h, m] = time.split(":").map(Number);
  const startMin = (h || 0) * 60 + (m || 0);
  const left = Math.max(0, Math.min(100, ((startMin - DAY_START) / DAY_SPAN) * 100));
  const width = Math.max(0, Math.min(100 - left, (120 / DAY_SPAN) * 100));
  return (
    <div className="timeline" aria-hidden="true">
      <div className="track"><i style={{ left: `${left}%`, width: `${width}%` }} /></div>
      <div className="ticks"><span>08:00</span><span>12:00</span><span>16:00</span><span>20:00</span><span>22:00</span></div>
    </div>
  );
}

// A single desk drawn as a table with chairs. Available desks lift and glow when hovered.
function Desk({ desk, selected, onSelect }) {
  const state = !desk.available ? "taken" : selected ? "selected" : "free";
  return (
    <button disabled={!desk.available} onClick={() => onSelect(desk.code)}
      className={`desk desk-${state}`} aria-pressed={selected}
      aria-label={`${desk.code}, ${desk.zone}, ${desk.available ? "available" : "reserved"}${desk.hasPower ? ", power outlet" : ""}`}>
      <span className="chair top" /><span className="chair bottom" />
      <span className="table">
        <Armchair size={22} />
        <b>{desk.code}</b>
        {desk.hasPower && <em title="Power outlet"><Zap size={11} /></em>}
      </span>
      <span className="desk-tip">{desk.zone} · {!desk.available ? "Reserved for this slot" : selected ? "Selected" : "Click to select"}{desk.hasPower ? " · Power" : ""}</span>
    </button>
  );
}

export default function Desks({
  desks, bookings, date, setDate, time, setTime, endISO, loadAll,
  selectedDesk, setSelectedDesk, reserveDesk, busy, student, burst
}) {
  const zones = [...new Set(desks.map((d) => d.zone))];
  const free = desks.filter((d) => d.available).length;
  return (
    <section className="content">
      <div className="section-intro">
        <div><h2>Study space finder</h2><p>Choose a two-hour slot, then pick a free desk on the floor plan.</p></div>
        <div className="slot-badge"><Clock3 size={16} /> 2-hour booking</div>
      </div>

      <Panel className="slot-panel">
        <div className="slot-controls">
          <div className="field"><label><CalendarDays size={14} /> Reservation date</label>
            <input type="date" min={today()} value={date} onChange={(e) => setDate(e.target.value)} /></div>
          <div className="field"><label><Clock3 size={14} /> Start time</label>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></div>
          <div className="slot-end"><small>Ends at</small><b>{timeOnly(endISO)}</b></div>
          <button className="icon-btn" onClick={loadAll} title="Refresh desks" aria-label="Refresh desks"><RefreshCw size={17} /></button>
        </div>
        <div className="chips">
          {QUICK_TIMES.map((t) => (
            <button key={t} className={`chip ${time === t ? "on" : ""}`} onClick={() => setTime(t)}>{t}</button>
          ))}
        </div>
        <SlotTimeline time={time} />
      </Panel>

      <Panel title="Live floor plan" subtitle="Click a free desk to select it. Reserved desks are striped."
        action={<span className="result-count">{free} of {desks.length} free</span>}>
        <div className="legend">
          <span><i className="dot free-dot" /> Available</span>
          <span><i className="dot sel-dot" /> Selected</span>
          <span><i className="dot taken-dot" /> Reserved for this slot</span>
          <span><Zap size={13} /> Has a power outlet</span>
        </div>
        <div className="room">
          {zones.map((zone) => (
            <div className="room-zone" key={zone}>
              <div className="zone-name">{zone}</div>
              <div className="desk-grid">
                {desks.filter((d) => d.zone === zone).map((d) => (
                  <Desk key={d.code} desk={d} selected={selectedDesk === d.code} onSelect={setSelectedDesk} />
                ))}
              </div>
            </div>
          ))}
        </div>
        {!desks.length && <Empty icon={Armchair} text="No desks loaded. Check that the backend server is running." />}
      </Panel>

      <Panel className={`reserve-panel ${selectedDesk ? "ready" : ""}`}>
        {burst && <Burst key={burst} />}
        <div className="reserve-copy">
          <h3>{selectedDesk ? `Desk ${selectedDesk} is ready for you` : "Confirm your reservation"}</h3>
          <p>{selectedDesk ? `Reserving for ${student || "you"}.` : "Select a free desk on the floor plan above."}</p>
          <small>{date} · {time} to {timeOnly(endISO)}</small>
        </div>
        <button className="primary-btn" disabled={!selectedDesk || busy} onClick={reserveDesk}>
          <CheckCircle2 size={17} /> Reserve selected desk
        </button>
      </Panel>

      <Panel title="Upcoming reservations" subtitle="Bookings saved in MongoDB.">
        {bookings.map((b) => (
          <div className="list-line" key={b._id}>
            <div className="list-icon"><Armchair size={17} /></div>
            <div className="line-main"><b>{b.deskCode} · {b.studentName}</b><small>{fmt(b.start)} to {fmt(b.end)}</small></div>
            <span className="pill blue-pill">Booked</span>
          </div>
        ))}
        {!bookings.length && <Empty icon={Armchair} text="No reservations have been made." />}
      </Panel>
    </section>
  );
}
