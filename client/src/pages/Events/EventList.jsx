// ✅ Events.jsx (READY TO PASTE) — same logic as your working code (modal open + filters)
// NOTE: This keeps your NEW UI card design, but fixes click logic by using selectedEvent modal like your working version.

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import styles from "./Events.module.css";

// ✅ Use your existing modal/details component (same as working code)
import EventDetails from "./EventDetails";

// MUI
import TextField from "@mui/material/TextField";
import InputAdornment from "@mui/material/InputAdornment";
import MenuItem from "@mui/material/MenuItem";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import Skeleton from "@mui/material/Skeleton";

// Icons
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import TuneRoundedIcon from "@mui/icons-material/TuneRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

const FALLBACK_COVERS = [
  "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1400&q=80",
  "https://images.unsplash.com/photo-1531058020387-3be344556be6?auto=format&fit=crop&w=1400&q=80",
];

const normalize = (v) => String(v || "").trim().toLowerCase();

const toDate = (d) => {
  if (!d) return null;
  const t = new Date(d);
  return isNaN(t.getTime()) ? null : t;
};

const dateLabel = (d) => {
  const t = toDate(d);
  if (!t) return "—";
  return t.toLocaleDateString();
};

// ✅ Same “status” concept as your working code
const getUIStatus = (e) => {
  const start = e?.start_date ? new Date(e.start_date) : null;
  const end = e?.end_date ? new Date(e.end_date) : null;
  const now = new Date();

  if (start && end) {
    if (now < start) return "upcoming";
    if (now > end) return "completed";
    return "live";
  }
  if (start) return now < start ? "upcoming" : "live";
  return "upcoming";
};

// ✅ Styling tone helper (for chips)
const statusTone = (status) => {
  const s = normalize(status);
  if (s === "completed") return { label: "completed", cls: styles.statusCompleted };
  if (s === "upcoming") return { label: "upcoming", cls: styles.statusUpcoming };
  return { label: "live", cls: styles.statusLive };
};

const EventList = () => {
  const [loading, setLoading] = useState(false);
  const [events, setEvents] = useState([]);
  const [err, setErr] = useState("");

  // ✅ Like your working code: selected event opens modal
  const [selectedEvent, setSelectedEvent] = useState(null);

  // UI filters
  const [q, setQ] = useState("");
  const [eventType, setEventType] = useState("all"); // category
  const [status, setStatus] = useState("all"); // upcoming/live/completed
  const [dateRange, setDateRange] = useState("all"); // all | week | month | past

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    setLoading(true);
    setErr("");
    try {
      const res = await API.get("/events");
      setEvents(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setEvents([]);
      setErr(e?.response?.data?.message || "Failed to load events.");
    } finally {
      setLoading(false);
    }
  };

  // categories like working code
  const categories = useMemo(() => {
    const set = new Set(
      (events || [])
        .map((e) => normalize(e?.category))
        .filter(Boolean)
    );
    return ["all", ...Array.from(set).sort()];
  }, [events]);

  const filtered = useMemo(() => {
    const now = new Date();

    const inDateRange = (e) => {
      const startISO = e?.start_date;
      if (!startISO) return true;
      const d = new Date(startISO);
      if (Number.isNaN(d.getTime())) return true;

      if (dateRange === "week") {
        const wk = new Date(now);
        wk.setDate(now.getDate() + 7);
        return d >= now && d <= wk;
      }
      if (dateRange === "month") {
        const mo = new Date(now);
        mo.setMonth(now.getMonth() + 1);
        return d >= now && d <= mo;
      }
      if (dateRange === "past") return d < now;
      return true;
    };

    const query = normalize(q);

    return (events || [])
      .filter((e) => {
        if (!query) return true;
        const hay = normalize(`${e?.title || ""} ${e?.description || ""} ${e?.category || ""} ${e?.location || ""}`);
        return hay.includes(query);
      })
      .filter((e) => (eventType === "all" ? true : normalize(e?.category) === eventType))
      .filter((e) => (status === "all" ? true : getUIStatus(e) === status))
      .filter(inDateRange);
  }, [events, q, eventType, status, dateRange]);

  const clearFilters = () => {
    setQ("");
    setEventType("all");
    setStatus("all");
    setDateRange("all");
  };

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* Header / Breadcrumb */}
        <div className={styles.breadcrumbs}>
          <span className={styles.crumbActive}>All Events</span>
          <span className={styles.crumbSep}>/</span>
          <Link className={styles.crumbLink} to="/student/dashboard">
            Dashboard
          </Link>
        </div>

        <div className={styles.titleRow}>
          <div>
            <h1 className={styles.title}>All Events</h1>
            <p className={styles.subtitle}>Discover and register for exciting inter-college events</p>
          </div>

          <Button variant="outlined" onClick={fetchEvents} disabled={loading}>
            Refresh
          </Button>
        </div>

        {/* Sticky Search + Filters */}
        <div className={styles.stickyBar}>
          <TextField
            fullWidth
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search events by title, category, location..."
            className={styles.search}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRoundedIcon />
                </InputAdornment>
              ),
            }}
          />

          <div className={styles.filterCard}>
            <div className={styles.filterHeader}>
              <div className={styles.filterTitle}>
                <TuneRoundedIcon fontSize="small" />
                <span>Filters</span>
              </div>

              <div className={styles.filterActions}>
                <Chip size="small" label={`${filtered.length} results`} className={styles.resultChip} />
                <button className={styles.clearBtn} onClick={clearFilters} type="button">
                  Clear
                </button>
              </div>
            </div>

            <Divider />

            <div className={styles.filterGrid}>
              <TextField
                select
                label="Event Type"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                size="small"
              >
                {categories.map((c) => (
                  <MenuItem key={c} value={c}>
                    {c === "all" ? "All Types" : c}
                  </MenuItem>
                ))}
              </TextField>

              <TextField select label="Status" value={status} onChange={(e) => setStatus(e.target.value)} size="small">
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="upcoming">Upcoming</MenuItem>
                <MenuItem value="live">Live</MenuItem>
                <MenuItem value="completed">Completed</MenuItem>
              </TextField>

              <TextField
                select
                label="Date Range"
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                size="small"
              >
                <MenuItem value="all">All Dates</MenuItem>
                <MenuItem value="week">Next 7 days</MenuItem>
                <MenuItem value="month">Next 30 days</MenuItem>
                <MenuItem value="past">Past events</MenuItem>
              </TextField>
            </div>
          </div>
        </div>

        {/* States */}
        {loading && (
          <div className={styles.grid}>
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className={styles.card}>
                <Skeleton variant="rounded" height={170} />
                <div className={styles.cardBody}>
                  <Skeleton height={24} width="70%" />
                  <Skeleton height={18} width="90%" />
                  <Skeleton height={18} width="55%" />
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && err && <div className={styles.emptyErr}>{err}</div>}

        {!loading && !err && filtered.length === 0 && (
          <div className={styles.empty}>
            <div className={styles.emptyTitle}>No events found</div>
            <div className={styles.emptyText}>Try changing filters or search keyword.</div>
            <Button variant="contained" onClick={clearFilters}>
              Reset Filters
            </Button>
          </div>
        )}

        {/* ✅ Cards: click opens modal (same as your working code) */}
        {!loading && !err && filtered.length > 0 && (
          <div className={styles.grid}>
            {filtered.map((e, idx) => {
              const st = getUIStatus(e);
              const tone = statusTone(st);

              const cover = e?.coverUrl || e?.cover_url || FALLBACK_COVERS[idx % FALLBACK_COVERS.length];

              return (
                <div
                  key={e._id}
                  className={styles.card}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedEvent(e)}
                  onKeyDown={(ev) => {
                    if (ev.key === "Enter" || ev.key === " ") setSelectedEvent(e);
                  }}
                >
                  <div
                    className={styles.cover}
                    style={{ backgroundImage: `url(${cover})` }}
                    aria-label={e?.title || "Event cover"}
                  >
                    <div className={styles.coverOverlay} />

                    <div className={styles.topChips}>
                      <Chip size="small" label={normalize(e?.category) || "event"} className={styles.catChip} />
                      <Chip size="small" label={tone.label} className={`${styles.statusChip} ${tone.cls}`} />
                    </div>
                  </div>

                  <div className={styles.cardBody}>
                    <div className={styles.cardTitle}>{e?.title || "Untitled Event"}</div>
                    <div className={styles.cardDesc}>{e?.description || "No description provided."}</div>

                    <div className={styles.metaRow}>
                      <div className={styles.metaItem}>
                        <CalendarMonthRoundedIcon fontSize="small" />
                        <span>{dateLabel(e?.start_date)}</span>
                      </div>

                      <div className={styles.metaItem}>
                        <LocationOnRoundedIcon fontSize="small" />
                        <span className={styles.metaLoc}>{e?.location || "—"}</span>
                      </div>
                    </div>

                    <div className={styles.cardFooter}>
                      <button
                        type="button"
                        className={styles.detailsBtn}
                        onClick={(ev) => {
                          ev.stopPropagation(); // ✅ prevent double trigger
                          setSelectedEvent(e);
                        }}
                      >
                        View Details
                        <ArrowForwardRoundedIcon fontSize="small" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ✅ Modal open exactly like working code */}
      {selectedEvent && <EventDetails event={selectedEvent} onClose={() => setSelectedEvent(null)} />}
    </div>
  );
};

export default EventList;
