import { useNavigate } from "react-router-dom";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import styles from "./Legal.module.css";

const Privacy = () => {
  const navigate = useNavigate();

  return (
    <div className={styles.page}>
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
          <h1 className={styles.title}>Privacy Policy</h1>
          <p className={styles.subtitle}>
            Your privacy matters to us. This page explains how data is handled.
          </p>
        </div>

        <div className={styles.paper}>
          <h2 className={styles.h2}>1. Information We Collect</h2>
          <p className={styles.p}>
            CampusEventHub may collect basic account information such as:
          </p>
          <ul className={styles.list}>
            <li>Name and email address</li>
            <li>College or institution name</li>
            <li>Role (student or college admin)</li>
            <li>Event registrations and feedback activity</li>
          </ul>

          <h2 className={styles.h2}>2. How Information Is Used</h2>
          <p className={styles.p}>
            Collected information is used solely to:
          </p>
          <ul className={styles.list}>
            <li>Manage event registrations and approvals</li>
            <li>Display dashboards and participation status</li>
            <li>Improve the platform experience</li>
          </ul>

          <h2 className={styles.h2}>3. Data Access</h2>
          <p className={styles.p}>
            Student data is visible only to authorized college administrators
            for event-related purposes. We do not sell or share user data with
            third-party services.
          </p>

          <h2 className={styles.h2}>4. Data Security</h2>
          <p className={styles.p}>
            Authentication is token-based. Users are responsible for keeping
            their login credentials secure. Unauthorized access attempts are restricted.
          </p>

          <h2 className={styles.h2}>5. Data Retention</h2>
          <p className={styles.p}>
            Data is retained only as long as necessary for academic, operational,
            or project requirements.
          </p>

          <h2 className={styles.h2}>6. Contact</h2>
          <p className={styles.p}>
            For privacy-related questions, contact{" "}
            <a className={styles.inlineLink} href="mailto:support@campuseventhub.com">
              support@campuseventhub.com
            </a>.
          </p>

          <div className={styles.note}>
            This privacy policy is intended for project/demo use. Replace with
            an official institutional policy before production.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Privacy;
