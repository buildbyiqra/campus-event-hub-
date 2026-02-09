import { useState, useContext } from "react";
import API from "../../api/axios";
import { AuthContext } from "../../context/AuthContext";
import styles from "./Auth.module.css";
import { useNavigate } from "react-router-dom";

// MUI
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";

// Icons
import MailOutlineRoundedIcon from "@mui/icons-material/MailOutlineRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";
import MarkEmailUnreadRoundedIcon from "@mui/icons-material/MarkEmailUnreadRounded";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await API.post("/auth/login", { email, password });
      login(res.data);

      if (res.data.user.role === "college_admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/student/dashboard");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.bgGlow} aria-hidden="true" />

      <form className={styles.card} onSubmit={handleSubmit}>
        <div className={styles.iconBadge} aria-hidden="true">
          <MarkEmailUnreadRoundedIcon fontSize="small" />
        </div>

        <h2 className={styles.title}>Welcome Back</h2>
        <p className={styles.subtitle}>Sign in to your CampusEventHub account</p>

        <div className={styles.formStack}>
          <TextField
            fullWidth
            type="email"
            label="Email Address"
            placeholder="Enter your email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <MailOutlineRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            label="Password"
            placeholder="Enter your password"
            required
            type={showPwd ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    edge="end"
                    onClick={() => setShowPwd((s) => !s)}
                    aria-label={showPwd ? "Hide password" : "Show password"}
                  >
                    {showPwd ? (
                      <VisibilityOffRoundedIcon fontSize="small" />
                    ) : (
                      <VisibilityRoundedIcon fontSize="small" />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          {/* Optional: demo credentials block like your screenshot */}
          <div className={styles.demoBox}>
            <div className={styles.demoTitle}>Demo credentials:</div>
            <div className={styles.demoLine}>
              Student: <span>john@university.edu</span> / <span>password123</span>
            </div>
            <div className={styles.demoLine}>
              College Admin: <span>sarah@university.edu</span> / <span>password123</span>
            </div>
            <div className={styles.demoLine}>
              Super Admin: <span>admin@university.edu</span> / <span>password123</span>
            </div>
          </div>

          <Button
            type="submit"
            className={styles.primaryBtn}
            variant="contained"
            disableElevation
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </Button>

          <p className={styles.footerText}>
            Don&apos;t have an account? <a href="/register">Sign up</a>
          </p>
        </div>
      </form>
    </div>
  );
};

export default Login;
