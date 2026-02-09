// ✅ NEW FILE: src/pages/Dashboard/StudentAnalytics.jsx
import { useEffect, useMemo, useState } from "react";
import API from "../../api/axios";
import styles from "./StudentDashboard.module.css";

// MUI
import Divider from "@mui/material/Divider";
import Chip from "@mui/material/Chip";
import Button from "@mui/material/Button";
import Avatar from "@mui/material/Avatar";

// Icons
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";
import HourglassTopRoundedIcon from "@mui/icons-material/HourglassTopRounded";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import InsightsRoundedIcon from "@mui/icons-material/InsightsRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import TimelineRoundedIcon from "@mui/icons-material/TimelineRounded";
import EmojiEventsRoundedIcon from "@mui/icons-material/EmojiEventsRounded";

const statusTone = (status) => {
  const s = String(status || "").toLowerCase();
  if (s === "approved") return { label: "approved", cls: styles.pillApproved, icon: <CheckCircleRoundedIcon fontSize="small" /> };
  if (s === "rejected") return { label: "rejected", cls: styles.pillRejected, icon: <CancelRoundedIcon fontSize="small" /> };
  return { label: "pending", cls: styles.pillPending, icon: <HourglassTopRoundedIcon fontSize="small" /> };
};

const daysBetween = (from) => {
  const a = new Date(from);
  const b = new Date();
  const diff = b.getTime() - a.getTime();
  return Math.max(0, Math.floor(diff / (1000 * 60 * 60 * 24)));
};

const StudentAnalytics = () => {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState("");

  const fetchMyRegs = async () => {
    setLoading(true);
    setErr("");
    try {
      // ✅ backend: GET /registrations/my (student)
      const res = await API.get("/registrations/my");
      setRows(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      setRows([]);
      setErr(e?.response?.data?.message || "Failed to load analytics. Check GET /registrations/my.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRegs();
  }, []);

  const analytics = useMemo(() => {
    const total = rows.length;

    let approved = 0;
    let pending = 0;
    let rejected = 0;

    const categoryCount = {};
    const pendingList = [];

    // timeline sorted by createdAt desc
    const timeline = [...rows].sort((a, b) => {
      const ta = new Date(a?.createdAt || 0).getTime();
      const tb = new Date(b?.createdAt || 0).getTime();
      return tb - ta;
    });

    for (const r of rows) {
      const st = String(r?.status || "pending").toLowerCase();
      if (st === "approved") approved++;
      else if (st === "rejected") rejected++;
      else pending++;

      const cat = String(r?.event_id?.category || "other").toLowerCase();
      categoryCount[cat] = (categoryCount[cat] || 0) + 1;

      if (st === "pending") {
        pendingList.push({
          id: r._id,
          title: r?.event_id?.title || "Event",
          days: daysBetween(r?.createdAt || Date.now()),
          createdAt: r?.createdAt,
          category: cat,
        });
      }
    }

    // score (simple gamification)
    const score = approved * 2 + pending * 1;

    // build category breakdown sorted
    const categoryBreakdown = Object.entries(categoryCount)
      .map(([k, v]) => ({ category: k, count: v }))
      .sort((a, b) => b.count - a.count);

    // insights (simple rule-based)
    const topCategory = categoryBreakdown[0]?.category;
    const approvalRate = total ? Math.round((approved / total) * 100) : 0;

    const insights = [];
    if (total === 0) {
      insights.push("Register for events to unlock your analytics.");
    } else {
      insights.push(`Your approval rate is ${approvalRate}%.`);
      if (topCategory) insights.push(`You participate most in “${topCategory}” events.`);
      if (pending > 0) insights.push("Pending requests usually clear faster when you register early and keep details accurate.");
      if (rejected > 0) insights.push("If rejected, check eligibility/requirements and try registering earlier next time.");
    }

    return {
      total,
      approved,
      pending,
      rejected,
      score,
      categoryBreakdown,
      timeline,
      pendingList: pendingList.sort((a, b) => b.days - a.days),
      insights,
    };
  }, [rows]);

  const progress = useMemo(() => {
    const t = analytics.total || 1;
    return {
      approvedPct: Math.round((analytics.approved / t) * 100),
      pendingPct: Math.round((analytics.pending / t) * 100),
      rejectedPct: Math.round((analytics.rejected / t) * 100),
    };
  }, [analytics]);

  return (
    <div className={styles.analyticsWrap}>
      {/* Header */}
      <div className={styles.analyticsHeader}>
        <div>
          <div className={styles.panelTitleRow}>
            <InsightsRoundedIcon fontSize="small" />
            <span className={styles.panelTitleText}>Analytics</span>
          </div>
          <div className={styles.panelSubText}>
            Track your approvals, pending time, and category-wise participation.
          </div>
        </div>

        <Button
          variant="outlined"
          startIcon={<RefreshRoundedIcon />}
          onClick={fetchMyRegs}
          disabled={loading}
        >
          Refresh
        </Button>
      </div>

      <Divider />

      {/* States */}
      {loading && <div className={styles.empty}>Loading analytics...</div>}
      {!loading && err && <div className={styles.empty} style={{ color: "crimson" }}>{err}</div>}

      {!loading && !err && (
        <>
          {/* SECTION 1: Approval Summary */}
          <div className={styles.analyticsSection}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>Approval Summary</span>
              <Chip
                label={`Participation Score: ${analytics.score}`}
                icon={<EmojiEventsRoundedIcon />}
                className={styles.scoreChip}
              />
            </div>

            <div className={styles.progressBar}>
              <div
                className={`${styles.progressSeg} ${styles.segApproved}`}
                style={{ width: `${progress.approvedPct}%` }}
                title={`Approved: ${analytics.approved}`}
              />
              <div
                className={`${styles.progressSeg} ${styles.segPending}`}
                style={{ width: `${progress.pendingPct}%` }}
                title={`Pending: ${analytics.pending}`}
              />
              <div
                className={`${styles.progressSeg} ${styles.segRejected}`}
                style={{ width: `${progress.rejectedPct}%` }}
                title={`Rejected: ${analytics.rejected}`}
              />
            </div>

            <div className={styles.summaryGrid}>
              <div className={styles.summaryCard}>
                <div className={styles.summaryIconApproved}><CheckCircleRoundedIcon /></div>
                <div>
                  <div className={styles.summaryLabel}>Approved</div>
                  <div className={styles.summaryValue}>{analytics.approved}</div>
                </div>
              </div>

              <div className={styles.summaryCard}>
                <div className={styles.summaryIconPending}><HourglassTopRoundedIcon /></div>
                <div>
                  <div className={styles.summaryLabel}>Pending</div>
                  <div className={styles.summaryValue}>{analytics.pending}</div>
                </div>
              </div>

              <div className={styles.summaryCard}>
                <div className={styles.summaryIconRejected}><CancelRoundedIcon /></div>
                <div>
                  <div className={styles.summaryLabel}>Rejected</div>
                  <div className={styles.summaryValue}>{analytics.rejected}</div>
                </div>
              </div>

              <div className={styles.summaryCard}>
                <div className={styles.summaryIconTotal}><TimelineRoundedIcon /></div>
                <div>
                  <div className={styles.summaryLabel}>Total</div>
                  <div className={styles.summaryValue}>{analytics.total}</div>
                </div>
              </div>
            </div>
          </div>

          {/* SECTION 2: Category-wise Participation */}
          <div className={styles.analyticsSection}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>
                <CategoryRoundedIcon fontSize="small" style={{ marginRight: 6 }} />
                Category Participation
              </span>
            </div>

            {analytics.categoryBreakdown.length === 0 ? (
              <div className={styles.empty}>No registrations yet.</div>
            ) : (
              <div className={styles.catList}>
                {analytics.categoryBreakdown.map((c) => {
                  const pct = analytics.total ? Math.round((c.count / analytics.total) * 100) : 0;
                  return (
                    <div key={c.category} className={styles.catRow}>
                      <div className={styles.catLeft}>
                        <span className={styles.catName}>{c.category}</span>
                        <span className={styles.catCount}>{c.count}</span>
                      </div>
                      <div className={styles.catBar}>
                        <div className={styles.catFill} style={{ width: `${pct}%` }} />
                      </div>
                      <div className={styles.catPct}>{pct}%</div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SECTION 3: Pending Duration */}
          <div className={styles.analyticsSection}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>Pending Duration</span>
            </div>

            {analytics.pendingList.length === 0 ? (
              <div className={styles.empty}>No pending registrations.</div>
            ) : (
              <div className={styles.pendingList}>
                {analytics.pendingList.slice(0, 6).map((p) => (
                  <div key={p.id} className={styles.pendingRow}>
                    <div className={styles.pendingLeft}>
                      <Avatar className={styles.pendingAvatar}>
                        {(p.title || "E").slice(0, 1).toUpperCase()}
                      </Avatar>
                      <div>
                        <div className={styles.pendingTitle}>{p.title}</div>
                        <div className={styles.pendingMeta}>
                          {p.category} • waiting since {p.days} day{p.days === 1 ? "" : "s"}
                        </div>
                      </div>
                    </div>
                    <Chip
                      size="small"
                      label="pending"
                      className={`${styles.pill} ${styles.pillPending}`}
                      icon={<HourglassTopRoundedIcon fontSize="small" />}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* SECTION 4: Timeline */}
          <div className={styles.analyticsSection}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>Registration Timeline</span>
            </div>

            {analytics.timeline.length === 0 ? (
              <div className={styles.empty}>No registrations yet.</div>
            ) : (
              <div className={styles.timeline}>
                {analytics.timeline.slice(0, 8).map((r) => {
                  const tone = statusTone(r?.status);
                  const title = r?.event_id?.title || "Event";
                  const when = new Date(r?.createdAt || Date.now()).toLocaleString();
                  const cat = String(r?.event_id?.category || "other").toLowerCase();

                  return (
                    <div key={r._id} className={styles.timelineRow}>
                      <div className={styles.timelineLeft}>
                        <Avatar className={styles.timelineAvatar}>
                          {(title || "E").slice(0, 1).toUpperCase()}
                        </Avatar>
                        <div>
                          <div className={styles.timelineTitle}>{title}</div>
                          <div className={styles.timelineMeta}>
                            {cat} • applied {when}
                          </div>
                        </div>
                      </div>

                      <Chip
                        size="small"
                        icon={tone.icon}
                        label={tone.label}
                        className={`${styles.pill} ${tone.cls}`}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* SECTION 5: Insights */}
          <div className={styles.analyticsSection}>
            <div className={styles.sectionHeader}>
              <span className={styles.sectionTitle}>Insights</span>
            </div>

            <div className={styles.insightsBox}>
              {analytics.insights.map((t, i) => (
                <div key={i} className={styles.insightLine}>
                  • {t}
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default StudentAnalytics;
