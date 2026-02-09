import { useNavigate } from "react-router-dom";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import styles from "./Legal.module.css";

const Help = () => {
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
      {/* ✕ Close Button */}
      <button
        className={styles.closeBtn}
        onClick={() => navigate(-1)}
        aria-label="Close"
        type="button"
      >
        <CloseRoundedIcon />
      </button>

      <div className={styles.container}>
        <div className={styles.hero}>
          <h1 className={styles.title}>Help</h1>
          <p className={styles.subtitle}>
            Quick support options for CampusEventHub.
          </p>
        </div>

        <div className={styles.cardGrid}>
          <div className={styles.card}>
            <div className={styles.cardTitle}>Contact Support</div>
            <div className={styles.cardText}>
              Email us and we’ll respond as soon as possible.
            </div>
            <a className={styles.primaryLink} href="mailto:support@campuseventhub.com">
              support@campuseventhub.com
            </a>
          </div>

          <div className={styles.card}>
            <div className={styles.cardTitle}>Common Issues</div>
            <div className={styles.list}>
              <div className={styles.listItem}>• Can’t register: check event status and login token.</div>
              <div className={styles.listItem}>• Logout issue: route must be public (not protected).</div>
              <div className={styles.listItem}>• Approval pending: wait for admin approval.</div>
            </div>
          </div>

          <div className={styles.card}>
            <div className={styles.cardTitle}>Security Tip</div>
            <div className={styles.cardText}>
              If you see “Unauthorized”, your token may be expired. Log in again.
            </div>
            <div className={styles.badge}>Token-based session</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Help;
