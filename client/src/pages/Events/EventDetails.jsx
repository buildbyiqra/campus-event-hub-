// ✅ EventDetails.jsx (READY TO PASTE) — STAR RATING + REAL SUBMIT (no UI-only)
import { useEffect, useMemo, useState } from "react";
import API from "../../api/axios";
import styles from "./EventDetails.module.css";

// MUI
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Divider from "@mui/material/Divider";
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import CircularProgress from "@mui/material/CircularProgress";
import Rating from "@mui/material/Rating";
import Snackbar from "@mui/material/Snackbar";
import Alert from "@mui/material/Alert";

// Icons
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import CalendarMonthRoundedIcon from "@mui/icons-material/CalendarMonthRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import PeopleAltRoundedIcon from "@mui/icons-material/PeopleAltRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import TaskAltRoundedIcon from "@mui/icons-material/TaskAltRounded";
import HowToRegRoundedIcon from "@mui/icons-material/HowToRegRounded";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import StarRoundedIcon from "@mui/icons-material/StarRounded";
import SendRoundedIcon from "@mui/icons-material/SendRounded";

const normalize = (v) => String(v || "").trim().toLowerCase();

const toDate = (d) => {
  if (!d) return null;
  const t = new Date(d);
  return isNaN(t.getTime()) ? null : t;
};

const formatDateTime = (d) => {
  const t = toDate(d);
  if (!t) return "—";
  return t.toLocaleString();
};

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

const statusTone = (status) => {
  const s = normalize(status);
  if (s === "completed") return { label: "Completed", cls: styles.statusCompleted };
  if (s === "upcoming") return { label: "Upcoming", cls: styles.statusUpcoming };
  return { label: "Live", cls: styles.statusLive };
};

const EventDetails = ({ event, onClose }) => {
  const [tab, setTab] = useState("details"); // details | feedback

  // ✅ Registration status (student)
  const [regLoading, setRegLoading] = useState(false);
  const [regData, setRegData] = useState(null); // null if not registered
  const [regErr, setRegErr] = useState("");

  // ✅ Register action
  const [registering, setRegistering] = useState(false);

  // ✅ Feedback (REAL STAR RATING)
  const [rating, setRating] = useState(0); // 0-5
  const [comment, setComment] = useState("");
  const [fbLoading, setFbLoading] = useState(false);

  // ✅ Toast
  const [toast, setToast] = useState({ open: false, type: "success", msg: "" });
  const openToast = (type, msg) => setToast({ open: true, type, msg });

  const st = useMemo(() => getUIStatus(event), [event]);
  const tone = useMemo(() => statusTone(st), [st]);

  // ✅ If you store cover url in event
  const cover =
    event?.coverUrl ||
    event?.cover_url ||
    "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1600&q=80";

  const canRegister = useMemo(() => {
    // If your schema has registrationOpen, respect it; otherwise allow.
    if (typeof event?.registrationOpen === "boolean") return event.registrationOpen;
    return true;
  }, [event]);

  const fetchMyStatus = async () => {
    if (!event?._id) return;
    setRegLoading(true);
    setRegErr("");
    try {
      const res = await API.get(`/registrations/status/${event._id}`);
      setRegData(res.data || null);
    } catch (e) {
      setRegData(null);
      setRegErr(e?.response?.data?.message || "Could not load registration status.");
    } finally {
      setRegLoading(false);
    }
  };

  useEffect(() => {
    fetchMyStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [event?._id]);

  const handleRegister = async () => {
    if (!event?._id) return;
    setRegistering(true);
    try {
      await API.post("/registrations", { event_id: event._id });
      await fetchMyStatus();
      openToast("success", "Registered successfully!");
    } catch (e) {
      openToast("error", e?.response?.data?.message || "Registration failed.");
    } finally {
      setRegistering(false);
    }
  };

  const statusText = useMemo(() => {
    if (regLoading) return "Checking your registration…";
    if (regErr) return regErr;
    if (!regData) return "Not registered yet.";
    const s = normalize(regData?.status);
    if (s === "approved") return "Registration Approved";
    if (s === "rejected") return "Registration Rejected";
    return "Registration Pending";
  }, [regLoading, regErr, regData]);

  const statusPillClass = useMemo(() => {
    if (regLoading) return styles.pillNeutral;
    if (regErr) return styles.pillDanger;
    if (!regData) return styles.pillNeutral;
    const s = normalize(regData?.status);
    if (s === "approved") return styles.pillSuccess;
    if (s === "rejected") return styles.pillDanger;
    return styles.pillWarning;
  }, [regLoading, regErr, regData]);

  // ✅ REAL FEEDBACK SUBMIT
  const submitFeedback = async () => {
    if (!event?._id) return;
    if (!rating) return openToast("error", "Please select a star rating.");

    setFbLoading(true);
    try {
      // ✅ IMPORTANT:
      // Your backend must have: POST /api/feedback
      // If your backend route is different, change "/feedback" below.
      await API.post("/feedback", {
        event_id: event._id,
        rating, // number 1..5
        comment: comment.trim(),
      });

      openToast("success", "Feedback submitted!");
      setRating(0);
      setComment("");
    } catch (e) {
      openToast("error", e?.response?.data?.message || "Failed to submit feedback.");
    } finally {
      setFbLoading(false);
    }
  };

  return (
    <div className={styles.backdrop} onMouseDown={onClose} role="dialog" aria-modal="true">
      <div className={styles.modal} onMouseDown={(e) => e.stopPropagation()}>
        {/* Header cover */}
        <div className={styles.cover} style={{ backgroundImage: `url(${cover})` }}>
          <div className={styles.coverOverlay} />

          <button className={styles.closeBtn} onClick={onClose} type="button" aria-label="Close">
            <CloseRoundedIcon />
          </button>

          <div className={styles.coverContent}>
            <div className={styles.chipsRow}>
              <Chip size="small" label={normalize(event?.category) || "event"} className={styles.catChip} />
              <Chip size="small" label={tone.label} className={`${styles.statusChip} ${tone.cls}`} />
            </div>

            <div className={styles.titleBlock}>
              <div className={styles.title}>{event?.title || "Untitled Event"}</div>
              <div className={styles.subtitle}>
                <SchoolRoundedIcon fontSize="small" />
                <span>{event?.college_id?.college || event?.college || "College"}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Body */}
        <div className={styles.body}>
          {/* Tabs */}
          <div className={styles.tabs}>
            <button
              type="button"
              className={tab === "details" ? styles.tabActive : styles.tab}
              onClick={() => setTab("details")}
            >
              <InfoOutlinedIcon fontSize="small" />
              Event Details
            </button>
            <button
              type="button"
              className={tab === "feedback" ? styles.tabActive : styles.tab}
              onClick={() => setTab("feedback")}
            >
              <StarRoundedIcon fontSize="small" />
              Feedback
            </button>
          </div>

          <Divider />

          {tab === "details" && (
            <>
              {/* Meta grid */}
              <div className={styles.metaGrid}>
                <div className={styles.metaCard}>
                  <div className={styles.metaIcon}>
                    <CalendarMonthRoundedIcon fontSize="small" />
                  </div>
                  <div>
                    <div className={styles.metaLabel}>Start</div>
                    <div className={styles.metaValue}>{formatDateTime(event?.start_date)}</div>
                  </div>
                </div>

                <div className={styles.metaCard}>
                  <div className={styles.metaIcon}>
                    <LocationOnRoundedIcon fontSize="small" />
                  </div>
                  <div>
                    <div className={styles.metaLabel}>Location</div>
                    <div className={styles.metaValue}>{event?.location || "—"}</div>
                  </div>
                </div>

                <div className={styles.metaCard}>
                  <div className={styles.metaIcon}>
                    <PeopleAltRoundedIcon fontSize="small" />
                  </div>
                  <div>
                    <div className={styles.metaLabel}>Participants</div>
                    <div className={styles.metaValue}>
                      {(event?.participants || 0)} / {(event?.maxParticipants || 500)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Description */}
              <div className={styles.section}>
                <div className={styles.sectionTitle}>Description</div>
                <div className={styles.desc}>{event?.description || "No description provided."}</div>
              </div>

              {/* Registration status */}
              <div className={styles.section}>
                <div className={styles.sectionTitle}>Registration</div>

                <div className={styles.regRow}>
                  <div className={`${styles.pill} ${statusPillClass}`}>
                    {regLoading ? <CircularProgress size={14} /> : <TaskAltRoundedIcon fontSize="small" />}
                    <span>{statusText}</span>
                  </div>

                  {!regData && (
                    <Button
                      variant="contained"
                      disableElevation
                      className={styles.registerBtn}
                      startIcon={<HowToRegRoundedIcon />}
                      onClick={handleRegister}
                      disabled={!canRegister || registering}
                    >
                      {registering ? "Registering..." : canRegister ? "Register Now" : "Registrations Closed"}
                    </Button>
                  )}
                </div>

                {!canRegister && (
                  <div className={styles.hintDanger}>
                    Registrations are currently closed for this event.
                  </div>
                )}
              </div>
            </>
          )}

          {tab === "feedback" && (
            <div className={styles.section}>
              <div className={styles.sectionTitle}>Give Feedback</div>

              {/* ⭐ NEW STAR RATING UI */}
              <div className={styles.feedbackCard}>
                <div className={styles.feedbackRow}>
                  <div className={styles.ratingCol}>
                    <div className={styles.fieldLabel}>Rating</div>
                    <div className={styles.starsLine}>
                      <Rating
                        value={rating}
                        onChange={(_, v) => setRating(v || 0)}
                        size="large"
                      />
                      <span className={styles.ratingText}>{rating ? `${rating}/5` : "Select stars"}</span>
                    </div>
                  </div>

                  <div className={styles.commentCol}>
                    <div className={styles.fieldLabel}>Comments</div>
                    <TextField
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      size="small"
                      fullWidth
                      placeholder="Write your feedback..."
                    />
                  </div>

                  <div className={styles.btnCol}>
                    <Button
                      variant="contained"
                      disableElevation
                      startIcon={<SendRoundedIcon />}
                      onClick={submitFeedback}
                      disabled={fbLoading || rating === 0}
                      className={styles.submitBtn}
                      fullWidth
                    >
                      {fbLoading ? "Submitting..." : "Submit Feedback"}
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ✅ TOAST */}
        <Snackbar
          open={toast.open}
          autoHideDuration={2500}
          onClose={() => setToast((p) => ({ ...p, open: false }))}
          anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
        >
          <Alert
            onClose={() => setToast((p) => ({ ...p, open: false }))}
            severity={toast.type}
            variant="filled"
            sx={{ width: "100%" }}
          >
            {toast.msg}
          </Alert>
        </Snackbar>
      </div>
    </div>
  );
};

export default EventDetails;
