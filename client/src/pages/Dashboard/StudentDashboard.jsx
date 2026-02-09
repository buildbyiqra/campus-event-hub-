// ✅ StudentDashboard.jsx (REPLACE FILE) — enhanced UI (gradient header, better cards, quick actions, search + filters in "My Events")
// Backend untouched: uses GET /registrations/my only
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/axios";
import styles from "./StudentDashboard.module.css";

// MUI
import Button from "@mui/material/Button";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Chip from "@mui/material/Chip";
import Avatar from "@mui/material/Avatar";
import Divider from "@mui/material/Divider";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import CircularProgress from "@mui/material/CircularProgress";

// Icons
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";
import PendingActionsRoundedIcon from "@mui/icons-material/PendingActionsRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import DownloadRoundedIcon from "@mui/icons-material/DownloadRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import FilterAltRoundedIcon from "@mui/icons-material/FilterAltRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

import StudentAnalytics from "./StudentAnalytics";

const StudentDashboard = () => {
  const [registrations, setRegistrations] = useState([]);
  const [tab, setTab] = useState(0);

  const [loading, setLoading] = useState(false);
  const [errMsg, setErrMsg] = useState("");

  // My Events filters (frontend-only)
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest"); // newest | oldest | name

  useEffect(() => {
    fetchMyRegistrations();
  }, []);

  const fetchMyRegistrations = async () => {
    setLoading(true);
    setErrMsg("");
    try {
      const res = await API.get("/registrations/my");
      setRegistrations(Array.isArray(res.data) ? res.data : []);
    } catch (err) {
      setRegistrations([]);
      setErrMsg(err?.response?.data?.message || "Failed to load registrations");
    } finally {
      setLoading(false);
    }
  };

  const metrics = useMemo(() => {
    const total = registrations.length;
    const approved = registrations.filter((r) => r.status === "approved").length;
    const pending = registrations.filter((r) => r.status === "pending").length;
    const rejected = registrations.filter((r) => r.status === "rejected").length;

    return { total, approved, pending, rejected };
  }, [registrations]);

  const recent = useMemo(() => {
    return [...registrations]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 6);
  }, [registrations]);

  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();

    let list = [...registrations];

    if (statusFilter !== "all") {
      list = list.filter((r) => (r?.status || "").toLowerCase() === statusFilter);
    }

    if (needle) {
      list = list.filter((r) => {
        const title = (r?.event_id?.title || "").toLowerCase();
        const cat = (r?.event_id?.category || "").toLowerCase();
        return title.includes(needle) || cat.includes(needle);
      });
    }

    if (sortBy === "newest") {
      list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === "oldest") {
      list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    } else if (sortBy === "name") {
      list.sort((a, b) =>
        String(a?.event_id?.title || "").localeCompare(String(b?.event_id?.title || ""))
      );
    }

    return list;
  }, [registrations, q, statusFilter, sortBy]);

  const statusChip = (status) => {
    const s = (status || "").toLowerCase();
    const label = s ? s.toUpperCase() : "UNKNOWN";

    if (s === "approved")
      return (
        <Chip
          size="small"
          label={label}
          className={`${styles.chip} ${styles.chipApproved}`}
        />
      );
    if (s === "pending")
      return (
        <Chip
          size="small"
          label={label}
          className={`${styles.chip} ${styles.chipPending}`}
        />
      );
    if (s === "rejected")
      return (
        <Chip
          size="small"
          label={label}
          className={`${styles.chip} ${styles.chipRejected}`}
        />
      );
    return <Chip size="small" label={label} className={styles.chip} />;
  };

  const exportCSV = () => {
    const rows = registrations.map((r) => ({
      event: r?.event_id?.title || "",
      category: r?.event_id?.category || "",
      status: r?.status || "",
      registeredAt: r?.createdAt ? new Date(r.createdAt).toISOString() : "",
    }));

    const header = ["event", "category", "status", "registeredAt"];
    const csv = [
      header.join(","),
      ...rows.map((row) =>
        header
          .map((k) => `"${String(row[k] ?? "").replace(/"/g, '""')}"`)
          .join(",")
      ),
    ].join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "my-registrations.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const StatCard = ({ tone, icon, label, value }) => (
    <div className={`${styles.statCard} ${styles[`tone_${tone}`]}`}>
      <div className={styles.statLeft}>
        <div className={`${styles.statIcon} ${styles[`icon_${tone}`]}`}>{icon}</div>
        <div>
          <div className={styles.statLabel}>{label}</div>
          <div className={styles.statValue}>{value}</div>
        </div>
      </div>
      <div className={styles.statSpark} />
    </div>
  );

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* HERO HEADER */}
        <div className={styles.hero}>
          <div className={styles.heroLeft}>
            <div className={styles.kicker}>Dashboard</div>
            <h1 className={styles.title}>Student Dashboard</h1>
            <p className={styles.subtitle}>
              Track your registered events and approval status in one place.
            </p>

            <div className={styles.heroActions}>
              <Button
                component={Link}
                to="/events"
                variant="contained"
                disableElevation
                className={styles.primaryBtn}
                startIcon={<CalendarMonthRoundedIcon />}
              >
                Browse Events
              </Button>

              <Button
                variant="outlined"
                className={styles.secondaryBtn}
                onClick={fetchMyRegistrations}
                startIcon={loading ? <CircularProgress size={18} /> : <FilterAltRoundedIcon />}
                disabled={loading}
              >
                Refresh
              </Button>
            </div>
          </div>

          <div className={styles.heroRight}>
            <div className={styles.tipCard}>
              <div className={styles.tipTitle}>Tip</div>
              <div className={styles.tipText}>
                Approvals are managed by your college admin. If your registration is pending for
                long, contact your coordinator.
              </div>
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className={styles.statsGrid}>
          <StatCard
            tone="blue"
            icon={<EventAvailableRoundedIcon />}
            label="Total Registrations"
            value={metrics.total}
          />
          <StatCard
            tone="green"
            icon={<CheckCircleRoundedIcon />}
            label="Approved"
            value={metrics.approved}
          />
          <StatCard
            tone="purple"
            icon={<PendingActionsRoundedIcon />}
            label="Pending"
            value={metrics.pending}
          />
          <StatCard
            tone="orange"
            icon={<CancelRoundedIcon />}
            label="Rejected"
            value={metrics.rejected}
          />
        </div>

        {/* Tabs */}
        <div className={styles.tabsWrap}>
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            className={styles.tabs}
            variant="scrollable"
            allowScrollButtonsMobile
          >
            <Tab label="Overview" />
            <Tab label="My Events" />
            <Tab label="Analytics" />
          </Tabs>
        </div>

        {/* Errors */}
        {errMsg && (
          <div className={styles.errorBar}>
            {errMsg}
            <button className={styles.linkBtn} type="button" onClick={fetchMyRegistrations}>
              Try again
            </button>
          </div>
        )}

        {/* TAB 0: Overview */}
        {tab === 0 && (
          <div className={styles.twoCol}>
            {/* Recent Registrations */}
            <div className={styles.panel}>
              <div className={styles.panelHeaderRow}>
                <div className={styles.panelTitle}>Recent Registrations</div>
                <button className={styles.linkBtn} type="button" onClick={() => setTab(1)}>
                  View all <ArrowForwardRoundedIcon fontSize="small" />
                </button>
              </div>

              <Divider />

              <div className={styles.panelBody}>
                {loading ? (
                  <div className={styles.empty}>Loading...</div>
                ) : recent.length === 0 ? (
                  <div className={styles.empty}>
                    No event registrations yet.{" "}
                    <Link className={styles.link} to="/events">
                      Explore events
                    </Link>
                  </div>
                ) : (
                  <div className={styles.list}>
                    {recent.map((reg) => (
                      <div key={reg._id} className={styles.rowItem}>
                        <div className={styles.rowLeft}>
                          <Avatar className={styles.avatar}>
                            {(reg?.event_id?.title || "E").slice(0, 1).toUpperCase()}
                          </Avatar>
                          <div className={styles.rowText}>
                            <div className={styles.rowTitle}>
                              {reg?.event_id?.title || "Untitled Event"}
                            </div>
                            <div className={styles.rowMeta}>
                              {reg?.event_id?.category
                                ? `${reg.event_id.category} • `
                                : ""}
                              Registered on{" "}
                              {reg.createdAt
                                ? new Date(reg.createdAt).toLocaleDateString()
                                : "-"}
                            </div>
                          </div>
                        </div>

                        <div className={styles.rowRight}>{statusChip(reg.status)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <div className={styles.panelTitle}>Quick Actions</div>
              </div>

              <Divider />

              <div className={styles.panelBody}>
                <div className={styles.quickGrid}>
                  <Button
                    component={Link}
                    to="/events"
                    variant="contained"
                    disableElevation
                    className={styles.primaryBtn}
                    fullWidth
                    startIcon={<CalendarMonthRoundedIcon />}
                  >
                    Browse New Events
                  </Button>

                  <Button
                    variant="outlined"
                    className={styles.secondaryBtn}
                    fullWidth
                    onClick={() => setTab(1)}
                  >
                    View All My Registrations
                  </Button>

                  <Button
                    variant="outlined"
                    className={styles.secondaryBtn}
                    fullWidth
                    onClick={exportCSV}
                    startIcon={<DownloadRoundedIcon />}
                  >
                    Export My Data
                  </Button>
                </div>

                <div className={styles.hint}>
                  You can export your registrations as CSV for submission or record keeping.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: My Events */}
        {tab === 1 && (
          <div className={styles.panel}>
            <div className={styles.panelHeaderRow}>
              <div>
                <div className={styles.panelTitle}>My Events</div>
                <div className={styles.panelSub}>
                  Search and filter your registrations (frontend-only).
                </div>
              </div>

              <div className={styles.filtersRow}>
                <TextField
                  size="small"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Search by event or category..."
                  className={styles.search}
                  InputProps={{
                    startAdornment: <SearchRoundedIcon style={{ marginRight: 8, opacity: 0.7 }} />,
                  }}
                />

                <TextField
                  size="small"
                  select
                  label="Status"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className={styles.select}
                >
                  <MenuItem value="all">All</MenuItem>
                  <MenuItem value="approved">Approved</MenuItem>
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="rejected">Rejected</MenuItem>
                </TextField>

                <TextField
                  size="small"
                  select
                  label="Sort"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className={styles.select}
                >
                  <MenuItem value="newest">Newest</MenuItem>
                  <MenuItem value="oldest">Oldest</MenuItem>
                  <MenuItem value="name">Event Name</MenuItem>
                </TextField>
              </div>
            </div>

            <Divider />

            <div className={styles.panelBody}>
              {loading ? (
                <div className={styles.empty}>Loading...</div>
              ) : filtered.length === 0 ? (
                <div className={styles.empty}>
                  No matching registrations.{" "}
                  <Link className={styles.link} to="/events">
                    Browse events
                  </Link>
                </div>
              ) : (
                <div className={styles.cardsGrid}>
                  {filtered.map((reg) => (
                    <div key={reg._id} className={styles.eventCard}>
                      <div className={styles.eventCardTop}>
                        <div className={styles.eventCardLeft}>
                          <Avatar className={styles.avatar}>
                            {(reg?.event_id?.title || "E").slice(0, 1).toUpperCase()}
                          </Avatar>
                          <div>
                            <div className={styles.eventTitle}>
                              {reg?.event_id?.title || "Untitled Event"}
                            </div>
                            <div className={styles.eventMeta}>
                              {reg?.event_id?.category || "category"} • Registered{" "}
                              {reg.createdAt
                                ? new Date(reg.createdAt).toLocaleDateString()
                                : "-"}
                            </div>
                          </div>
                        </div>

                        <div>{statusChip(reg.status)}</div>
                      </div>

                      <div className={styles.eventCardBottom}>
                        <div className={styles.miniTag}>
                          Event ID: <span>{String(reg?.event_id?._id || "-").slice(-6)}</span>
                        </div>
                        <button
                          className={styles.cardLink}
                          type="button"
                          onClick={() => alert("Optional: open event details from Events page")}
                        >
                          View details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Analytics */}
        {tab === 2 && (
          <div className={styles.panel}>
            <StudentAnalytics registrations={registrations} />
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
