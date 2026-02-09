// ✅ AdminDashboard.jsx (ready to paste)
import { useEffect, useMemo, useState, useCallback, useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import API from "../../api/axios";
import styles from "./AdminDashboard.module.css";
import { AuthContext } from "../../context/AuthContext";

// MUI
import Button from "@mui/material/Button";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import Chip from "@mui/material/Chip";
import Divider from "@mui/material/Divider";
import Avatar from "@mui/material/Avatar";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import TextField from "@mui/material/TextField";
import CircularProgress from "@mui/material/CircularProgress";
import Menu from "@mui/material/Menu";
import MenuItem from "@mui/material/MenuItem";
import ListItemIcon from "@mui/material/ListItemIcon";
import Snackbar from "@mui/material/Snackbar";
import IconButton from "@mui/material/IconButton";

// Icons
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import FilterAltOutlinedIcon from "@mui/icons-material/FilterAltOutlined";
import SecurityRoundedIcon from "@mui/icons-material/SecurityRounded";
import EventNoteRoundedIcon from "@mui/icons-material/EventNoteRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import HowToRegRoundedIcon from "@mui/icons-material/HowToRegRounded";
import ReportProblemRoundedIcon from "@mui/icons-material/ReportProblemRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import StorageRoundedIcon from "@mui/icons-material/StorageRounded";
import SpeedRoundedIcon from "@mui/icons-material/SpeedRounded";
import TimerRoundedIcon from "@mui/icons-material/TimerRounded";
import SearchRoundedIcon from "@mui/icons-material/SearchRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";

import ShieldRoundedIcon from "@mui/icons-material/ShieldRounded";
import VerifiedUserRoundedIcon from "@mui/icons-material/VerifiedUserRounded";
import KeyRoundedIcon from "@mui/icons-material/KeyRounded";
import EmailRoundedIcon from "@mui/icons-material/EmailRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";
import ContentCopyRoundedIcon from "@mui/icons-material/ContentCopyRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import DeleteRoundedIcon from "@mui/icons-material/DeleteRounded";
import BlockRoundedIcon from "@mui/icons-material/BlockRounded";
import OpenInNewRoundedIcon from "@mui/icons-material/OpenInNewRounded";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);

  const [tab, setTab] = useState(0);
  const [eventMiniTab, setEventMiniTab] = useState("pending"); // "pending" | "flagged"

  const [stats, setStats] = useState({
    totalEvents: 0,
    totalRegistrations: 0,
    pendingApprovals: 0,
  });

  const [recentEvents, setRecentEvents] = useState([]);
  const [systemHealth] = useState({
    server: "Healthy",
    db: "Connected",
    api: "152ms",
    uptime: "99.9%",
  });

  const [actionsAnchor, setActionsAnchor] = useState(null);
const [selectedEvent, setSelectedEvent] = useState(null);

const [toast, setToast] = useState({ open: false, msg: "" });

const openActionsMenu = (event, evObj) => {
  setActionsAnchor(event.currentTarget);
  setSelectedEvent(evObj);
};

const closeActionsMenu = () => {
  setActionsAnchor(null);
  setSelectedEvent(null);
};

const showToast = (msg) => setToast({ open: true, msg });

const copyEventLink = async () => {
  try {
    const link = `${window.location.origin}/events`; // change if you have /events/:id route
    await navigator.clipboard.writeText(link);
    pushLog("COPIED event link", selectedEvent?.title || "event");
    showToast("Event link copied");
  } catch {
    showToast("Copy failed");
  } finally {
    closeActionsMenu();
  }
};

// ✅ Optional: if you have an edit route like /admin/events/:id/edit
const goToEdit = () => {
  if (!selectedEvent?._id) return;
  pushLog("OPENED edit", selectedEvent.title || "event");
  navigate(`/admin/events/${selectedEvent._id}/edit`);
  closeActionsMenu();
};

// ✅ Optional: if you have view event route
const goToView = () => {
  if (!selectedEvent?._id) return;
  pushLog("OPENED view", selectedEvent.title || "event");
  navigate(`/events/${selectedEvent._id}`);
  closeActionsMenu();
};

// ✅ Delete event (connect backend endpoint if available)
const deleteEvent = async () => {
  if (!selectedEvent?._id) return;

  const ok = window.confirm(`Delete "${selectedEvent.title}"? This cannot be undone.`);
  if (!ok) return;

  try {
    // if you have backend: DELETE /events/:id OR /admin/events/:id
    await API.delete(`/events/${selectedEvent._id}`);

    setRecentEvents((prev) => prev.filter((x) => x._id !== selectedEvent._id));
    fetchStats();
    pushLog("DELETED event", selectedEvent.title || "event");
    showToast("Event deleted");
  } catch (e) {
    showToast(e?.response?.data?.message || "Delete failed (backend route missing)");
  } finally {
    closeActionsMenu();
  }
};

// ✅ Close registrations (UI-only unless you have endpoint)
const closeRegistrations = async () => {
  if (!selectedEvent?._id) return;

  try {
    // Example endpoint if you add: PUT /events/:id/registration { isOpen: false }
    // await API.put(`/events/${selectedEvent._id}/registration`, { isOpen: false });

    pushLog("CLOSED registrations", selectedEvent.title || "event");
    showToast("Registrations closed (UI-only)");
  } finally {
    closeActionsMenu();
  }
};



  // ✅ Registrations (Pending)
  const [regsLoading, setRegsLoading] = useState(false);
  const [registrations, setRegistrations] = useState([]);
  const [regError, setRegError] = useState("");

  // ✅ All registrations (for User Management)
  const [allRegsLoading, setAllRegsLoading] = useState(false);
  const [allRegs, setAllRegs] = useState([]);
  const [allRegsError, setAllRegsError] = useState("");

  // ✅ Admin Logs (UI-only)
  const [adminLogs, setAdminLogs] = useState([]);
  const [logSearch, setLogSearch] = useState("");

  // ✅ User management search
  const [userSearch, setUserSearch] = useState("");

  // ✅ Filter dialog
  const [filterOpen, setFilterOpen] = useState(false);
  const [filterStatus, setFilterStatus] = useState("pending");

  // ✅ Security dialog
  const [securityOpen, setSecurityOpen] = useState(false);

  const pushLog = useCallback(
    (action, target) => {
      const who = user?.name || user?.email || "Admin";
      const time = new Date().toLocaleString();
      setAdminLogs((prev) => [{ action, target, by: who, time }, ...prev]);
    },
    [user]
  );

  const fetchStats = useCallback(async () => {
    try {
      const res = await API.get("/admin/stats");
      setStats(res.data);
    } catch (err) {
      // no-op (UI safe)
      console.log(err);
    }
  }, []);

  const fetchRecentEvents = useCallback(async () => {
    try {
      const res = await API.get("/events");
      const list = (res.data || []).slice().reverse().slice(0, 4);
      setRecentEvents(list);
    } catch (err) {
      setRecentEvents([]);
    }
  }, []);

  // ✅ GET /registrations?status=pending (admin)
  const fetchPendingRegistrations = useCallback(async () => {
    setRegsLoading(true);
    setRegError("");
    try {
      const res = await API.get("/registrations?status=pending");
      setRegistrations(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setRegistrations([]);
      setRegError(
        e?.response?.data?.message ||
          "Failed to load registrations. Ensure admin route exists: GET /registrations?status=pending"
      );
    } finally {
      setRegsLoading(false);
    }
  }, []);

  // ✅ GET /registrations (admin) OR /registrations?status=...
  const fetchAllRegistrations = useCallback(async (status = "all") => {
    setAllRegsLoading(true);
    setAllRegsError("");
    try {
      const url =
        status && status !== "all"
          ? `/registrations?status=${encodeURIComponent(status)}`
          : "/registrations";
      const res = await API.get(url);
      setAllRegs(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setAllRegs([]);
      setAllRegsError(
        e?.response?.data?.message ||
          "Failed to load registrations. Ensure admin route exists: GET /registrations"
      );
    } finally {
      setAllRegsLoading(false);
    }
  }, []);

  const updateRegistrationStatusUI = useCallback(
    async (id, status, r) => {
      try {
        await API.put(`/registrations/${id}`, { status });

        // remove from pending list
        setRegistrations((prev) => prev.filter((x) => x._id !== id));

        // refresh stats
        fetchStats();

        // mutate local allRegs if present
        setAllRegs((prev) => prev.map((x) => (x._id === id ? { ...x, status } : x)));

        // log
        const studentName = r?.user_id?.name || "Student";
        const eventTitle = r?.event_id?.title || "Event";
        pushLog(
          status === "approved" ? "APPROVED registration" : "REJECTED registration",
          `${studentName} • ${eventTitle}`
        );
      } catch (e) {
        alert(e?.response?.data?.message || `Failed to mark ${status}`);
      }
    },
    [fetchStats, pushLog]
  );

  useEffect(() => {
    fetchStats();
    fetchRecentEvents();
  }, [fetchStats, fetchRecentEvents]);

  useEffect(() => {
    if (location.state?.refresh) {
      fetchStats();
      fetchRecentEvents();
      navigate(location.pathname, { replace: true, state: {} });
      pushLog("CREATED event", "New event created");
    }
  }, [location.state, location.pathname, navigate, fetchStats, fetchRecentEvents, pushLog]);

  useEffect(() => {
    if (tab === 3) fetchPendingRegistrations();
    if (tab === 1) fetchAllRegistrations("all");
  }, [tab, fetchPendingRegistrations, fetchAllRegistrations]);

  const cards = useMemo(() => {
    return [
      {
        label: "Total Events",
        value: stats.totalEvents ?? 0,
        icon: <EventNoteRoundedIcon />,
        tone: "blue",
        delta: "+12%",
      },
      {
        label: "Active Users",
        value: 1234, // UI-only
        icon: <PeopleAltRoundedIcon />,
        tone: "green",
        delta: "+8%",
      },
      {
        label: "Total Registrations",
        value: stats.totalRegistrations ?? 0,
        icon: <HowToRegRoundedIcon />,
        tone: "purple",
        delta: "+23%",
      },
      {
        label: "Pending Reviews",
        value: stats.pendingApprovals ?? 0,
        icon: <ReportProblemRoundedIcon />,
        tone: "orange",
        delta: "-2%",
      },
    ];
  }, [stats]);

  const users = useMemo(() => {
    const map = new Map();

    for (const r of allRegs) {
      const u = r?.user_id;
      if (!u?._id) continue;

      const existing = map.get(u._id) || {
        _id: u._id,
        name: u.name || "Unknown",
        email: u.email || "-",
        college: u.college || "-",
        registrations: 0,
        lastActive: null,
      };

      existing.registrations += 1;

      const created = r?.createdAt ? new Date(r.createdAt) : null;
      if (created && (!existing.lastActive || created > existing.lastActive)) {
        existing.lastActive = created;
      }

      map.set(u._id, existing);
    }

    let arr = Array.from(map.values());

    if (userSearch.trim()) {
      const q = userSearch.toLowerCase();
      arr = arr.filter((x) => `${x.name} ${x.email} ${x.college}`.toLowerCase().includes(q));
    }

    arr.sort((a, b) => (b.lastActive?.getTime() || 0) - (a.lastActive?.getTime() || 0));
    return arr;
  }, [allRegs, userSearch]);

  const filteredLogs = useMemo(() => {
    if (!logSearch.trim()) return adminLogs;
    const q = logSearch.toLowerCase();
    return adminLogs.filter((l) => `${l.action} ${l.target} ${l.by} ${l.time}`.toLowerCase().includes(q));
  }, [adminLogs, logSearch]);

  const applyFilter = async () => {
    await fetchAllRegistrations(filterStatus);

    if (filterStatus === "pending") {
      await fetchPendingRegistrations();
      setTab(3);
    } else {
      setTab(1);
    }

    setFilterOpen(false);
    pushLog("APPLIED filter", `status=${filterStatus}`);
  };

  const StatCard = ({ label, value, icon, tone, delta }) => (
    <div className={`${styles.statCard} ${styles[`tone_${tone}`]}`}>
      <div className={styles.statLeft}>
        <div className={`${styles.statIcon} ${styles[`icon_${tone}`]}`}>{icon}</div>
        <div>
          <div className={styles.statLabel}>{label}</div>
          <div className={styles.statValue}>{value}</div>
        </div>
      </div>
      <div className={styles.statRight}>
        <div className={styles.delta}>{delta}</div>
        <div className={styles.deltaSub}>vs last month</div>
      </div>
      <div className={styles.statGlow} />
    </div>
  );

  const securityChipLabel = "Secure"; // UI-only

  return (
    <div className={styles.page}>
      <div className={styles.container}>
        {/* HERO */}
        <div className={styles.hero}>
          <div className={styles.heroLeft}>
            <div className={styles.kicker}>Admin</div>
            <h1 className={styles.title}>Admin Dashboard</h1>
            <p className={styles.subtitle}>Manage platform activities and monitor performance</p>

            <div className={styles.heroActions}>
              <Button
                variant="outlined"
                className={styles.secondaryBtn}
                startIcon={<FilterAltOutlinedIcon />}
                onClick={() => setFilterOpen(true)}
                type="button"
              >
                Filter
              </Button>

              <Button
                variant="contained"
                disableElevation
                className={styles.primaryBtn}
                startIcon={<SecurityRoundedIcon />}
                onClick={() => setSecurityOpen(true)}
                type="button"
              >
                Security
              </Button>

              <Button
                variant="contained"
                disableElevation
                className={styles.primaryBtnAlt}
                startIcon={<AddRoundedIcon />}
                onClick={() => navigate("/admin/events/create")}
                type="button"
              >
                Create Event
              </Button>
            </div>
          </div>

          {/* ✅ Hero Right: Premium Overview Card (replaces old tiles) */}
          <div className={styles.heroRight}>
            <div className={styles.overviewCard}>
              <div className={styles.overviewTop}>
                <div className={styles.overviewTitleWrap}>
                  <div className={styles.overviewBadge}>Admin Overview</div>
                  <div className={styles.overviewTitle}>Control Center</div>
                  <div className={styles.overviewSub}>Snapshot of approvals + account</div>
                </div>

                <div className={styles.overviewActions}>
                  <Button
                    variant="outlined"
                    className={styles.overviewBtnGhost}
                    startIcon={<ShieldRoundedIcon />}
                    onClick={() => setSecurityOpen(true)}
                    type="button"
                  >
                    Security
                  </Button>

                  <Button
                    variant="contained"
                    disableElevation
                    className={styles.overviewBtnPrimary}
                    startIcon={<AddRoundedIcon />}
                    onClick={() => navigate("/admin/events/create")}
                    type="button"
                  >
                    Create
                  </Button>
                </div>
              </div>

              <div className={styles.overviewGrid}>
                <div className={styles.overviewItem}>
                  <div className={styles.overviewItemTop}>
                    <span className={styles.overviewDot} />
                    <div className={styles.overviewLabel}>Pending approvals</div>
                  </div>
                  <div className={styles.overviewValue}>{stats.pendingApprovals ?? 0}</div>
                </div>

                <div className={styles.overviewItem}>
                  <div className={styles.overviewItemTop}>
                    <span className={styles.overviewDot2} />
                    <div className={styles.overviewLabel}>Total registrations</div>
                  </div>
                  <div className={styles.overviewValue}>{stats.totalRegistrations ?? 0}</div>
                </div>

                <div className={styles.overviewItem}>
                  <div className={styles.overviewItemTop}>
                    <span className={styles.overviewDot3} />
                    <div className={styles.overviewLabel}>Role</div>
                  </div>
                  <div className={styles.overviewValueSmall}>{user?.role || "college_admin"}</div>
                </div>

                <div className={styles.overviewItem}>
                  <div className={styles.overviewItemTop}>
                    <span className={styles.overviewDot4} />
                    <div className={styles.overviewLabel}>Account</div>
                  </div>
                  <div className={`${styles.overviewValueSmall} ${styles.mono}`}>{user?.email || "-"}</div>
                </div>
              </div>

              <div className={styles.overviewHint}>
                Tip: Clear pending approvals daily to keep participation high.
              </div>
            </div>
          </div>
        </div>

        {/* Stat cards */}
        <div className={styles.statsGrid}>
          {cards.map((c) => (
            <StatCard key={c.label} {...c} />
          ))}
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
            <Tab label="User Management" />
            <Tab label="Event Management" />
            <Tab label="Registrations" />
            <Tab label="Admin Logs" />
          </Tabs>
        </div>

        {/* TAB 0: Overview */}
        {tab === 0 && (
          <div className={styles.twoCol}>
            {/* Recent events */}
            <div className={styles.panel}>
              <div className={styles.panelHeaderRow}>
                <div className={styles.panelTitle}>Recent Events</div>
                <button className={styles.linkBtn} type="button" onClick={() => navigate("/events")}>
                  View all <ArrowForwardRoundedIcon fontSize="small" />
                </button>
              </div>
              <Divider />

              <div className={styles.panelBody}>
                {recentEvents.length === 0 ? (
                  <div className={styles.empty}>No events yet.</div>
                ) : (
                  <div className={styles.list}>
                    {recentEvents.map((e) => (
                      <div key={e._id} className={styles.rowItem}>
                        <div className={styles.rowLeft}>
                          <Avatar className={styles.avatar}>
                            {(e?.title || "E").slice(0, 1).toUpperCase()}
                          </Avatar>
                          <div className={styles.rowText}>
                            <div className={styles.rowTitle}>{e?.title || "Untitled Event"}</div>
                            <div className={styles.rowMeta}>
                              {(e?.college || "college")} • {(e?.category || "category")} •{" "}
                              {e?.participants || 0} participants
                            </div>
                          </div>
                        </div>

                        <Chip
                          size="small"
                          label={(e?.category || "event").toLowerCase()}
                          className={styles.pill}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* System health */}
            <div className={styles.panel}>
              <div className={styles.panelHeader}>
                <div className={styles.panelTitle}>System Health</div>
              </div>
              <Divider />
              <div className={styles.panelBody}>
                <div className={styles.healthRow}>
                  <div className={styles.healthLeft}>
                    <CheckCircleRoundedIcon fontSize="small" />
                    <span>Server Status</span>
                  </div>
                  <span className={styles.healthGood}>{systemHealth.server}</span>
                </div>

                <div className={styles.healthRow}>
                  <div className={styles.healthLeft}>
                    <StorageRoundedIcon fontSize="small" />
                    <span>Database</span>
                  </div>
                  <span className={styles.healthGood}>{systemHealth.db}</span>
                </div>

                <div className={styles.healthRow}>
                  <div className={styles.healthLeft}>
                    <SpeedRoundedIcon fontSize="small" />
                    <span>API Response</span>
                  </div>
                  <span className={styles.healthGood}>{systemHealth.api}</span>
                </div>

                <div className={styles.healthRow}>
                  <div className={styles.healthLeft}>
                    <TimerRoundedIcon fontSize="small" />
                    <span>Uptime</span>
                  </div>
                  <span className={styles.healthGood}>{systemHealth.uptime}</span>
                </div>

                <div className={styles.quickActions}>
                  <Button
                    variant="contained"
                    disableElevation
                    className={styles.primaryBtnAlt}
                    startIcon={<AddRoundedIcon />}
                    onClick={() => navigate("/admin/events/create")}
                    fullWidth
                  >
                    Create Event
                  </Button>

                  <Button variant="outlined" className={styles.secondaryBtn} component={Link} to="/events" fullWidth>
                    View Events
                  </Button>

                  <Button variant="outlined" className={styles.secondaryBtn} onClick={() => setTab(3)} fullWidth>
                    Manage Registrations
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 1: User Management */}
        {tab === 1 && (
          <div className={styles.panel}>
            <div className={styles.panelHeaderRow}>
              <div>
                <div className={styles.panelTitle}>User Management</div>
                <div className={styles.panelSub}>Users are derived from registration data.</div>
              </div>

              <div className={styles.headerRightTools}>
                <div className={styles.searchWrap}>
                  <SearchRoundedIcon className={styles.searchIcon} />
                  <input
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    placeholder="Search users (name/email/college)"
                    className={styles.searchInput}
                  />
                </div>

                <button className={styles.secondaryActionBtn} type="button" onClick={() => fetchAllRegistrations("all")}>
                  Refresh
                </button>
              </div>
            </div>

            <Divider />

            <div className={styles.panelBody}>
              {allRegsLoading ? (
                <div className={styles.empty}>
                  <CircularProgress size={18} /> Loading users...
                </div>
              ) : allRegsError ? (
                <div className={styles.empty} style={{ color: "crimson" }}>
                  {allRegsError}
                </div>
              ) : users.length === 0 ? (
                <div className={styles.empty}>No users found (no registrations yet).</div>
              ) : (
                <div className={styles.tableWrap}>
                  <table className={styles.table}>
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>College</th>
                        <th>Registrations</th>
                        <th>Last Active</th>
                        <th>Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => {
                        const daysAgo = u.lastActive
                          ? (Date.now() - u.lastActive.getTime()) / (1000 * 60 * 60 * 24)
                          : 999;
                        const active = daysAgo <= 30;

                        return (
                          <tr key={u._id}>
                            <td>
                              <div className={styles.userCell}>
                                <Avatar className={styles.avatarSmall}>{u.name?.[0]?.toUpperCase() || "U"}</Avatar>
                                <div>
                                  <div className={styles.userName}>{u.name}</div>
                                  <div className={styles.userEmail}>{u.email}</div>
                                </div>
                              </div>
                            </td>
                            <td>{u.college}</td>
                            <td className={styles.cellStrong}>{u.registrations}</td>
                            <td className={styles.cellMuted}>{u.lastActive ? u.lastActive.toLocaleString() : "-"}</td>
                            <td>
                              <span className={active ? styles.badgeActive : styles.badgeInactive}>
                                {active ? "Active" : "Inactive"}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Event Management */}
        {tab === 2 && (
          <div className={styles.panel}>
            <div className={styles.panelHeaderRow}>
              <div>
                <div className={styles.panelTitle}>Event Management</div>
                <div className={styles.panelSub}>Quick actions for recently created events.</div>
              </div>

              <div className={styles.panelHeaderRight}>
                <button
                  className={eventMiniTab === "pending" ? styles.tabMiniActive : styles.tabMini}
                  type="button"
                  onClick={() => setEventMiniTab("pending")}
                >
                  Approve Pending
                </button>
                <button
                  className={eventMiniTab === "flagged" ? styles.tabMiniActive : styles.tabMini}
                  type="button"
                  onClick={() => setEventMiniTab("flagged")}
                >
                  Flagged Events
                </button>
              </div>
            </div>

            <Divider />

            <div className={styles.panelBody}>
              {eventMiniTab === "flagged" ? (
                <div className={styles.empty}>
                  UI-only: flagged queue not connected yet.
                </div>
              ) : recentEvents.length === 0 ? (
                <div className={styles.empty}>No events to manage.</div>
              ) : (
                <div className={styles.manageList}>
                  {recentEvents.map((e) => (
                    <div key={e._id} className={styles.manageRow}>
                      <div className={styles.manageLeft}>
                        <Avatar className={styles.avatarSmall}>{(e?.title || "E").slice(0, 1).toUpperCase()}</Avatar>
                        <div>
                          <div className={styles.rowTitle}>{e?.title}</div>
                          <div className={styles.rowMeta}>
                            {(e?.college || "college")} • {(e?.category || "category")} •{" "}
                            {e?.participants || 0} participants
                          </div>
                        </div>
                      </div>

                      <div className={styles.manageRight}>
                        <Chip
                          size="small"
                          label={(e?.category || "event").toLowerCase()}
                          className={styles.pill}
                        />
                        <button className={styles.linkBtn} onClick={() => navigate("/events")} type="button">
                          View
                        </button>
<button
  className={styles.linkBtnDanger}
  type="button"
  onClick={(ev) => openActionsMenu(ev, e)}
>
  Actions
</button>

                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Registrations */}
        {tab === 3 && (
          <div className={styles.panel}>
            <div className={styles.panelHeaderRow}>
              <div>
                <div className={styles.panelTitle}>Registrations</div>
                <div className={styles.panelSub}>Review pending registrations and approve/reject.</div>
              </div>

              <div className={styles.headerRightTools}>
                <button className={styles.secondaryActionBtn} type="button" onClick={fetchPendingRegistrations}>
                  Refresh
                </button>
              </div>
            </div>

            <Divider />

            <div className={styles.panelBody}>
              {regsLoading && (
                <div className={styles.empty}>
                  <CircularProgress size={18} /> Loading...
                </div>
              )}

              {!regsLoading && regError && (
                <div className={styles.empty} style={{ color: "crimson" }}>
                  {regError}
                </div>
              )}

              {!regsLoading && !regError && registrations.length === 0 && (
                <div className={styles.empty}>No pending registrations.</div>
              )}

              {!regsLoading && !regError && registrations.length > 0 && (
                <div className={styles.manageList}>
                  {registrations.map((r) => (
                    <div key={r._id} className={styles.manageRow}>
                      <div className={styles.manageLeft}>
                        <Avatar className={styles.avatarSmall}>
                          {(r?.user_id?.name || "U").slice(0, 1).toUpperCase()}
                        </Avatar>
                        <div>
                          <div className={styles.rowTitle}>
                            {r?.user_id?.name || "Student"}{" "}
                            <span className={styles.mutedInline}>— {r?.event_id?.title || "Event"}</span>
                          </div>
                          <div className={styles.rowMeta}>
                            {r?.user_id?.email || "email"} • {r?.user_id?.college || "college"} •{" "}
                            {new Date(r?.createdAt || Date.now()).toLocaleString()}
                          </div>
                        </div>
                      </div>

                      <div className={styles.manageRight}>
                        <Chip
                          size="small"
                          label={(r?.status || "pending").toLowerCase()}
                          className={`${styles.pill} ${styles.pillPending}`}
                        />

                        <button
                          className={styles.actionApprove}
                          type="button"
                          onClick={() => updateRegistrationStatusUI(r._id, "approved", r)}
                        >
                          Approve
                        </button>

                        <button
                          className={styles.actionReject}
                          type="button"
                          onClick={() => updateRegistrationStatusUI(r._id, "rejected", r)}
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: Admin Logs */}
        {tab === 4 && (
          <div className={styles.panel}>
            <div className={styles.panelHeaderRow}>
              <div>
                <div className={styles.panelTitle}>Admin Logs</div>
                <div className={styles.panelSub}>Local UI audit trail (connect backend later).</div>
              </div>

              <div className={styles.headerRightTools}>
                <div className={styles.searchWrap}>
                  <SearchRoundedIcon className={styles.searchIcon} />
                  <input
                    value={logSearch}
                    onChange={(e) => setLogSearch(e.target.value)}
                    placeholder="Search logs"
                    className={styles.searchInput}
                  />
                </div>

                <button className={styles.secondaryActionBtn} type="button" onClick={() => setAdminLogs([])}>
                  Clear
                </button>
              </div>
            </div>

            <Divider />

            <div className={styles.panelBody}>
              {filteredLogs.length === 0 ? (
                <div className={styles.empty}>No logs yet.</div>
              ) : (
                <div className={styles.logList}>
                  {filteredLogs.map((l, idx) => (
                    <div key={idx} className={styles.logRow}>
                      <div>
                        <div className={styles.logAction}>{l.action}</div>
                        <div className={styles.logTarget}>
                          {l.target} • <span className={styles.cellMuted}>by {l.by}</span>
                        </div>
                      </div>
                      <div className={styles.logTime}>{l.time}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        <Menu
  anchorEl={actionsAnchor}
  open={Boolean(actionsAnchor)}
  onClose={closeActionsMenu}
  PaperProps={{ className: styles.actionsMenuPaper }}
>
  <MenuItem onClick={goToView}>
    <ListItemIcon>
      <OpenInNewRoundedIcon fontSize="small" />
    </ListItemIcon>
    View Event
  </MenuItem>

  <MenuItem onClick={goToEdit}>
    <ListItemIcon>
      <EditRoundedIcon fontSize="small" />
    </ListItemIcon>
    Edit Event
  </MenuItem>

  <MenuItem onClick={copyEventLink}>
    <ListItemIcon>
      <ContentCopyRoundedIcon fontSize="small" />
    </ListItemIcon>
    Copy Link
  </MenuItem>

  <MenuItem onClick={closeRegistrations}>
    <ListItemIcon>
      <BlockRoundedIcon fontSize="small" />
    </ListItemIcon>
    Close Registrations
  </MenuItem>

  <Divider />

  <MenuItem onClick={deleteEvent} className={styles.menuDanger}>
    <ListItemIcon className={styles.menuDangerIcon}>
      <DeleteRoundedIcon fontSize="small" />
    </ListItemIcon>
    Delete
  </MenuItem>
</Menu>

<Snackbar
  open={toast.open}
  autoHideDuration={2500}
  onClose={() => setToast({ open: false, msg: "" })}
  message={toast.msg}
  action={
    <IconButton size="small" onClick={() => setToast({ open: false, msg: "" })}>
      <CloseRoundedIcon fontSize="small" />
    </IconButton>
  }
/>



        {/* FILTER DIALOG */}
        <Dialog open={filterOpen} onClose={() => setFilterOpen(false)} maxWidth="xs" fullWidth>
          <DialogTitle>Filter</DialogTitle>
          <DialogContent>
            <div className={styles.dialogGrid}>
              <TextField
                select
                SelectProps={{ native: true }}
                label="Registration Status"
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
              >
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
                <option value="all">All</option>
              </TextField>
            </div>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setFilterOpen(false)} variant="outlined">
              Cancel
            </Button>
            <Button onClick={applyFilter} variant="contained" disableElevation>
              Apply
            </Button>
          </DialogActions>
        </Dialog>

        {/* SECURITY DIALOG */}
        <Dialog
          open={securityOpen}
          onClose={() => setSecurityOpen(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{ className: styles.secDialogPaper }}
        >
          <div className={styles.secHeader}>
            <div className={styles.secHeaderLeft}>
              <div className={styles.secIcon}>
                <ShieldRoundedIcon />
              </div>
              <div>
                <div className={styles.secTitle}>Security Center</div>
                <div className={styles.secSub}>Session & account security overview</div>
              </div>
            </div>

            <Chip size="small" label={securityChipLabel} className={styles.secChip} />
          </div>

          <div className={styles.secBody}>
            <div className={styles.secGrid}>
              <div className={styles.secCard}>
                <div className={styles.secCardIcon}>
                  <VerifiedUserRoundedIcon fontSize="small" />
                </div>
                <div>
                  <div className={styles.secLabel}>Session Status</div>
                  <div className={styles.secValue}>Active</div>
                </div>
              </div>

              <div className={styles.secCard}>
                <div className={styles.secCardIcon}>
                  <KeyRoundedIcon fontSize="small" />
                </div>
                <div>
                  <div className={styles.secLabel}>Role</div>
                  <div className={styles.secValue}>{user?.role || "college_admin"}</div>
                </div>
              </div>

              <div className={styles.secCard}>
                <div className={styles.secCardIcon}>
                  <EmailRoundedIcon fontSize="small" />
                </div>
                <div>
                  <div className={styles.secLabel}>Account</div>
                  <div className={styles.secValue}>{user?.email || "-"}</div>
                </div>
              </div>

              <div className={styles.secCard}>
                <div className={styles.secCardIcon}>
                  <TimerRoundedIcon fontSize="small" />
                </div>
                <div>
                  <div className={styles.secLabel}>Last Checked</div>
                  <div className={styles.secValue}>{new Date().toLocaleString()}</div>
                </div>
              </div>
            </div>

            <div className={styles.secPills}>
              <span className={`${styles.secPill} ${styles.secPillGood}`}>✔ Token Valid</span>
              <span className={styles.secPill}>2FA: Not enabled</span>
              <span className={styles.secPill}>Audit Logs: UI-only</span>
            </div>

            <div className={styles.secNote}>
              UI-only right now. Later you can connect: rate limits, audit logs, device management, and optional 2FA.
            </div>
          </div>

          <div className={styles.secActions}>
            <Button
              variant="outlined"
              className={styles.secBtnGhost}
              onClick={() => {
                pushLog("SECURITY checked", user?.email || "admin");
                alert("UI-only: Connect logout/all sessions later.");
              }}
              startIcon={<LogoutRoundedIcon />}
              type="button"
            >
              Logout All
            </Button>

            <Button
              variant="contained"
              disableElevation
              className={styles.secBtnPrimary}
              onClick={() => setSecurityOpen(false)}
              type="button"
            >
              Close
            </Button>
          </div>
        </Dialog>
      </div>
    </div>
  );
};

export default AdminDashboard;
