// ================================
// Gatsby Glam polish: art-deco background, shimmer divider, refined typography
// Portrait: smaller + adjustable opacity (admin-only slider 50%–70%)
// Export: hidden for guests; admin-only via ?admin=1 + PIN
// ================================

import { useEffect, useMemo, useState } from "react";
import "./App.css";

import mood1 from "./assets/moodboard-1.jpg";
import mood2 from "./assets/moodboard-2.jpg";

const EVENT = {
  title: "Kaylin Turns 30",
  theme: "Goodbye to the Roaring 1920’s — Great Gatsby Glam",
  dateISO: "2026-08-09",
  startTime: "15:00",
  endTime: "21:00",
  rsvpDeadlineISO: "2026-07-15",
  venue: "Jagtershof Sportsground - Kuilsriver Rugby Club",
  address: "Kuilsriver Rugby Club, 41 Jagtersstraat, Jagtershof, Cape Town, 7580",
  publicSiteUrl: "https://kaylin-roaring-30.netlify.app/",
  adminPin: "1920",
};

const GOOGLE_ENDPOINT = "https://script.google.com/macros/s/AKfycbxcjDkb4FzXrdqzW-go9vd3rGOGLg_VxRxrJyjnAED8kl4GwPkVu6znvG62EElqE8R8/exec";


function formatDate(iso) {
  return new Date(iso + "T00:00:00").toLocaleDateString(undefined, {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

const EVENT_TARGET_ISO = `${EVENT.dateISO}T${EVENT.startTime}:00`;

function useIsAdminRoute() {
  const [isAdminRoute, setIsAdminRoute] = useState(false);

  useEffect(() => {
    const read = () => {
      const params = new URLSearchParams(window.location.search);
      setIsAdminRoute(params.get("admin") === "1");
    };
    read();

    // If URL changes without reload
    window.addEventListener("popstate", read);
    return () => window.removeEventListener("popstate", read);
  }, []);

  return isAdminRoute;
}

function Countdown() {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const diff = useMemo(() => {
    const d = new Date(EVENT_TARGET_ISO).getTime() - now;
    if (d <= 0) return null;

    const s = Math.floor(d / 1000);
    return {
      Days: Math.floor(s / 86400),
      Hours: Math.floor((s % 86400) / 3600),
      Minutes: Math.floor((s % 3600) / 60),
      Seconds: s % 60,
    };
  }, [now]);

  if (!diff) return <div className="countdown-done">It’s party time! 🥂</div>;

  return (
    <div className="countdown-grid">
      {Object.entries(diff).map(([label, value]) => (
        <div className="countdown-pill" key={label}>
          <div className="countdown-num">{String(value).padStart(2, "0")}</div>
          <div className="countdown-label">{label}</div>
        </div>
      ))}
    </div>
  );
}

function RSVPForm({ onSubmit }) {
  const [form, setForm] = useState({
    name: "",
    surname: "",
    phone: "",
    attendance: "Yes",
    notes: "",
  });

  const [submitted, setSubmitted] = useState(false);

  const canSubmit =
    form.name.trim().length > 0 &&
    form.surname.trim().length > 0 &&
    form.phone.trim().length > 0;

async function submit() {
  const payload = {
    ...form,
    submittedAt: new Date().toISOString(),
    userAgent: navigator.userAgent,
    source: "gatsby-gala-site",
  };

  try {
    await fetch(GOOGLE_ENDPOINT, {
  method: "POST",
  headers: {
    "Content-Type": "text/plain;charset=utf-8",
  },
  body: JSON.stringify(payload),
});

    setSubmitted(true);
  } catch (err) {
    alert("Something went wrong. Please try again.");
  }
}

  if (submitted) {
    return (
      <div className="thanks-card">
        <h3 className="thanks-title">Thank you — RSVP received ✨</h3>
        <p className="thanks-sub">We can’t wait to celebrate with you.</p>

        <div className="summary">
          <div><span>Name:</span> {form.name} {form.surname}</div>
          <div><span>Attending:</span> {form.attendance}</div>
          <div><span>Party size:</span> 1</div>
        </div>

        <button className="btn btn-secondary" onClick={() => setSubmitted(false)}>
          Submit another RSVP
        </button>
      </div>
    );
  }

  
    return (
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
      <div className="two-col">
        <div>
          <label>First name *</label>
          <input
            className="input"
            placeholder="e.g., Thando"
            value={form.name}
            onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))}
          />
        </div>
        <div>
          <label>Surname *</label>
          <input
            className="input"
            placeholder="e.g., Mokoena"
            value={form.surname}
            onChange={(e) => setForm((s) => ({ ...s, surname: e.target.value }))}
          />
        </div>
      </div>

      <div className="two-col">
        <div>
          <label>Phone *</label>
          <input
            className="input"
            placeholder="e.g., 07x xxx xxxx"
            value={form.phone}
            onChange={(e) => setForm((s) => ({ ...s, phone: e.target.value }))}
          />
        </div>
        <div>
          <label>Will you attend?</label>
          <select
            className="input"
            value={form.attendance}
            onChange={(e) => setForm((s) => ({ ...s, attendance: e.target.value }))}
          >
            <option value="Yes">Yes</option>
            <option value="No">No</option>
            <option value="Maybe">Maybe</option>
          </select>
        </div>
      </div>

      <div className="two-col">
        <div>
          <label>RSVP deadline</label>
          <input className="input" value={formatDate(EVENT.rsvpDeadlineISO)} readOnly />
        </div>
      </div>

      <div>
        <label>Notes (optional)</label>
        <textarea
          className="input textarea"
          placeholder="Dietary needs / arrival notes / anything else"
          value={form.notes}
          onChange={(e) => setForm((s) => ({ ...s, notes: e.target.value }))}
        />
      </div>
    
      <button
        className="btn btn-primary"
        type="submit"
        disabled={!canSubmit || submitted}
      >
        Submit RSVP
      </button>

      <div className="tiny">
        By submitting, you agree your RSVP info can be used for guest list + catering planning.
      </div>
    </form>
  );
}

function ExportGuestList({ submissions }) {
  function exportCSV() {
    // Export ALL submissions (Yes / No / Maybe), primary guests only
    const headers = ["FirstName", "Surname", "Phone", "Attendance", "Notes", "SubmittedAt", "Role"];

    const escape = (v) => {
      const str = (v ?? "").toString();
      return /[\n\r,"]/.test(str) ? `"${str.replaceAll('"', '""')}"` : str;
    };

    const rows = (submissions || []).map((s) => [
      (s.name || "").trim(),
      (s.surname || "").trim(),
      (s.phone || "").trim(),
      (s.attendance || "").trim(),
      (s.notes || "").trim(),
      s.submittedAt || "",
      "Primary",
    ]);

    const csv = [headers.map(escape).join(",")]
      .concat(rows.map((r) => r.map(escape).join(",")))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "kaylin-roaring-30-all-rsvps.csv";
    document.body.appendChild(a);
    a.click();
    a.remove();

    URL.revokeObjectURL(url);
  }

  const hasAny = (submissions || []).length > 0;

  return (
    <div className="export-wrap">
      <button className="btn btn-secondary" onClick={exportCSV} disabled={!hasAny}>
        Export Guest List (All RSVPs)
      </button>

      {!hasAny ? (
        <div className="tiny" style={{ marginTop: 10 }}>
          No RSVPs yet — once someone submits, you’ll be able to export.
        </div>
      ) : null}
    </div>
  );
}


function QR({ url }) {
  const src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(url)}`;

  return (
    <div className="qr-wrap">
      <img className="qr-img" src={src} alt="QR Code" />
      <div className="tiny break">{url}</div>
    </div>
  );
}

function AdminGate({ children, portraitOpacity, setPortraitOpacity }) {
  const [unlocked, setUnlocked] = useState(false);
  const [pin, setPin] = useState("");
  const [err, setErr] = useState("");

  if (!unlocked) {
    return (
      <div className="card">
        <h2>Admin</h2>
        <p className="small">Enter PIN to unlock host tools.</p>
        <div className="two-col">
          <input
            className="input"
            type="password"
            placeholder="PIN"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
          />
          <button
            className="btn btn-primary"
            onClick={() => {
              if (pin === EVENT.adminPin) {
                setUnlocked(true);
                setErr("");
              } else {
                setErr("Incorrect PIN");
              }
            }}
          >
            Unlock
          </button>
        </div>
        {err ? <div className="tiny" style={{ color: "#f4b4b4" }}>{err}</div> : null}
      </div>
    );
  }

  return (
    <div className="card">
      <h2>Host Tools</h2>
      <p className="small">Only visible in admin mode.</p>

      <div className="admin-tools">
        <div className="admin-row">
          <div className="admin-label">Portrait opacity</div>
          <div className="admin-control">
            <input
              type="range"
              min="0.2"
              max="1"
              step="0.01"
              value={portraitOpacity}
              onChange={(e) => setPortraitOpacity(Number(e.target.value))}
            />
            <span className="tiny">{Math.round(portraitOpacity * 100)}%</span>
          </div>
        </div>

        <div className="admin-row">{children}</div>
      </div>
    </div>
  );
}

function HeadcountDashboard() {
  const [stats, setStats] = useState(null);
  const [status, setStatus] = useState("loading"); 
  // loading | ready | error

  useEffect(() => {
    fetch(GOOGLE_ENDPOINT)
      .then(async (r) => {
        const text = await r.text();

        let data;
        try {
          data = JSON.parse(text);
        } catch (e) {
          console.error("Non‑JSON response from Google:", text);
          throw new Error("Invalid JSON");
        }

        if (!Array.isArray(data)) {
          console.error("Expected array, got:", data);
          throw new Error("Unexpected data shape");
        }

        const counts = { Yes: 0, No: 0, Maybe: 0 };

        data.forEach((row) => {
          const val = String(row.Attendance || "").trim();
          if (counts[val] !== undefined) {
            counts[val]++;
          }
        });

        setStats({
          total: data.length,
          yes: counts.Yes,
          no: counts.No,
          maybe: counts.Maybe,
        });

        setStatus("ready");
      })
      .catch((err) => {
        console.error("Headcount failed:", err);
        setStatus("error");
      });
  }, []);

  if (status === "loading") {
    return <div className="tiny">Loading headcount…</div>;
  }

  if (status === "error") {
    return (
      <div className="tiny" style={{ color: "#f4b4b4" }}>
        Headcount unavailable.<br />
        Check Google Script URL & deployment.
      </div>
    );
  }

  return (
    <div className="headcount-grid">
      <div className="headcount-card yes">
        <div className="num">{stats.yes}</div>
        <div className="label">Attending ✅</div>
      </div>

      <div className="headcount-card maybe">
        <div className="num">{stats.maybe}</div>
        <div className="label">Maybe 🤔</div>
      </div>

      <div className="headcount-card no">
        <div className="num">{stats.no}</div>
        <div className="label">Not attending ❌</div>
      </div>

      <div className="headcount-card total">
        <div className="num">{stats.total}</div>
        <div className="label">Total RSVPs</div>
      </div>
    </div>
  );
}


export default function App() {
  const [submissions, setSubmissions] = useState([]);
  const isAdminRoute = useIsAdminRoute();

  // Portrait opacity: default 60% (within 50–70%). Adjustable in admin.
  const [portraitOpacity, setPortraitOpacity] = useState(0.9);


  return (
    <div className="shell">
      <header className="hero">
        <div className="hero-card">
          <div className="hero-text">
            <div className="kicker">✦ From Roaring 20’s to Thriving 30’s ✦</div>
            <h1 className="title">{EVENT.title}</h1>
            <p className="subtitle">{EVENT.theme}</p>

            <div className="deco-line shimmer" />

            <div className="details">
              <div>
                <strong>{formatDate(EVENT.dateISO)}</strong> • Starts <strong>{EVENT.startTime}</strong>
              </div>
              <div>{EVENT.venue}</div>
              <div className="muted">{EVENT.address}</div>
            </div>

            <div className="btn-row">
              <a href="#rsvp" className="btn btn-primary">RSVP Now</a>
              <a href="#dress" className="btn btn-secondary">Dress Inspiration</a>
            </div>

            <div className="hero-buttons">
              <a href="https://photos.app.goo.gl/JQM4GWFeSGcLuXdk9" className="btn">
                📸 Upload Photos
              </a>
              <a
                href="https://docs.google.com/forms/d/e/1FAIpQLSebcBWrMp3XEwPXGOqAV384eQzsSeKd81dshJeMpnIjIiePQg/viewform?usp=header"
                className="btn"
              >
                🎶 Song Request
              </a>
            </div>
          </div>
        </div>
      </header>


            
            {isAdminRoute ? (
              <div className="tiny" style={{ marginTop: 10 }}>
                Admin mode enabled (URL includes <code>?admin=1</code>).
              </div>
            ) : null}
          </div>
      </header>

      <section className="card">
        <h2>A LITTLE PARTY NEVER KILLED NOBODY!✨ LET THE COUNTDOWN BEGIN: </h2>
        <p className="small"> Arrive on time to capture the glamour — Instant Photo Booth moments await ✨</p>
        <Countdown />
      </section>

      <section id="dress" className="card">
        <h2>Great Gatsby Glam — Dress Inspiration</h2>
        <p className="small">
          Pearls, fringe, feathers, sequins, tuxedos, suspenders, bow ties — BRING THE GLAM ✨
        </p>

        <div className="gallery">
          <div className="frame"><img src={mood1} alt="Moodboard 1" /></div>
          <div className="frame"><img src={mood2} alt="Moodboard 2" /></div>
        </div>

        <div className="deco-line shimmer" style={{ marginTop: 14 }} />

        <ul className="bullets">
          <li><strong>Ladies:</strong> Fringe dresses, pearls, feathers, gloves, headpieces</li>
          <li><strong>Gents:</strong> Waistcoats, bow ties, suspenders, newsboy caps</li>
          <li><strong>Finishing touches:</strong> gold accents, sparkle, vintage glam</li>
        </ul>
      </section>

      <section id="rsvp" className="card">
        <h2>RSVP</h2>
        <p className="small">Please RSVP by <strong>{formatDate(EVENT.rsvpDeadlineISO)}</strong>.</p>
        <RSVPForm />
      </section>

      {/* Export hidden from guests. Only visible in admin route and after PIN unlock */}
      
      {isAdminRoute ? (
        <AdminGate portraitOpacity={portraitOpacity} setPortraitOpacity={setPortraitOpacity}>
          <HeadcountDashboard />
          <ExportGuestList /> {/* optional if you still keep it */}
        </AdminGate>
      ) : null}


      <section className="card">
        <h2>QR Code</h2>
        <p className="small">Scan QR to upload your party photos/videos.</p>
        <QR url="https://photos.app.goo.gl/JQM4GWFeSGcLuXdk9" />
      </section>

      <section className="card">
      <h2>Song Requests</h2>
      <p className="small">Tell us what song you’d love to hear!</p>
      <iframe
        src="https://docs.google.com/forms/d/e/1FAIpQLSebcBWrMp3XEwPXGOqAV384eQzsSeKd81dshJeMpnIjIiePQg/viewform?embedded=true"
        width="640"
        height="426"
        frameBorder="0"
        marginHeight="0"
        marginWidth="0"
      >
        Loading…
      </iframe>
    </section>


      <footer className="footer">
         ✨ All Gifts and Gift cards are welcome ✨ • Feel free to bring your own XYZ 🥂 • See you at {EVENT.startTime} 🥂
      </footer>
    </div>
  );
}
