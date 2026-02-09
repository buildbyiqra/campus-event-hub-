import { useNavigate } from "react-router-dom";
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import styles from "./Legal.module.css";

const Terms = () => {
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
          <h1 className={styles.title}>Terms & Conditions</h1>
          <p className={styles.subtitle}>
            Please read these terms carefully before using CampusEventHub.
          </p>
        </div>

        <div className={styles.paper}>
          <h2 className={styles.h2}>1. Platform Purpose</h2>
          <p className={styles.p}>
            CampusEventHub is an academic event-management platform designed to
            help colleges manage events, registrations, approvals, and feedback
            in a structured and transparent way.
          </p>

          <h2 className={styles.h2}>2. User Roles</h2>
          <p className={styles.p}>
            The platform supports two main roles:
          </p>
          <ul className={styles.list}>
            <li>Students – can browse events, register, and submit feedback</li>
            <li>College Admins – can create events, approve registrations, and manage data</li>
          </ul>

          <h2 className={styles.h2}>3. Acceptable Use</h2>
          <p className={styles.p}>
            Users must not misuse the platform. This includes but is not limited to:
          </p>
          <ul className={styles.list}>
            <li>Submitting false or misleading information</li>
            <li>Spamming registrations or feedback</li>
            <li>Attempting to bypass approval or security mechanisms</li>
          </ul>

          <h2 className={styles.h2}>4. Event Registrations</h2>
          <p className={styles.p}>
            Event registrations may require approval from a college administrator.
            Approval or rejection decisions are final and depend on event capacity,
            eligibility, and institutional rules.
          </p>

          <h2 className={styles.h2}>5. Feedback & Content</h2>
          <p className={styles.p}>
            Feedback submitted by users should be respectful and relevant to the
            event experience. Inappropriate or abusive content may be removed.
          </p>

          <h2 className={styles.h2}>6. Modifications</h2>
          <p className={styles.p}>
            These terms may be updated as the platform evolves. Continued use of
            CampusEventHub implies acceptance of updated terms.
          </p>

          <div className={styles.note}>
            This is a starter terms template for academic/project use. Replace with
            institution-approved terms before production deployment.
          </div>
        </div>
      </div>
    </div>
  );
};

export default Terms;
