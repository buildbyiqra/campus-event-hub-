import { useMemo, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/axios";
import { AuthContext } from "../../context/AuthContext";
import styles from "./Auth.module.css";

// MUI
import TextField from "@mui/material/TextField";
import MenuItem from "@mui/material/MenuItem";
import Button from "@mui/material/Button";
import InputAdornment from "@mui/material/InputAdornment";
import IconButton from "@mui/material/IconButton";

// Icons
import PersonOutlineRoundedIcon from "@mui/icons-material/PersonOutlineRounded";
import MailOutlineRoundedIcon from "@mui/icons-material/MailOutlineRounded";
import SchoolRoundedIcon from "@mui/icons-material/SchoolRounded";
import LockRoundedIcon from "@mui/icons-material/LockRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import VisibilityOffRoundedIcon from "@mui/icons-material/VisibilityOffRounded";

const Register = () => {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    college: "",
    role: "student",
  });

  // Frontend-only confirm password (won't affect backend)
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirmPwd, setShowConfirmPwd] = useState(false);
  const [loading, setLoading] = useState(false);

  const passwordsMatch = useMemo(() => {
    if (!confirmPassword) return true;
    return formData.password === confirmPassword;
  }, [formData.password, confirmPassword]);

  const handleChange = (e) => {
    setFormData((p) => ({
      ...p,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!passwordsMatch) return alert("Passwords do not match");

    setLoading(true);
    try {
      const res = await API.post("/auth/register", formData);

      // save token + user
      login(res.data);

      // role based redirect
      if (res.data.user.role === "college_admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/student/dashboard");
      }
    } catch (err) {
      alert(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.bgGlow} aria-hidden="true" />

      <form className={styles.card} onSubmit={handleSubmit}>
        <div className={styles.iconBadge} aria-hidden="true">
          <PersonOutlineRoundedIcon fontSize="small" />
        </div>

        <h2 className={styles.title}>Create Account</h2>
        <p className={styles.subtitle}>Join CampusEventHub today</p>

        <div className={styles.formStack}>
          <TextField
            fullWidth
            name="name"
            label="Full Name"
            placeholder="Enter your full name"
            required
            value={formData.name}
            onChange={handleChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonOutlineRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            type="email"
            name="email"
            label="Email Address"
            placeholder="Enter your email"
            required
            value={formData.email}
            onChange={handleChange}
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
            name="college"
            label="College/University"
            placeholder="Enter your college name"
            required
            value={formData.college}
            onChange={handleChange}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SchoolRoundedIcon fontSize="small" />
                </InputAdornment>
              ),
            }}
          />

          <TextField
            fullWidth
            select
            name="role"
            label="Role"
            value={formData.role}
            onChange={handleChange}
          >
            <MenuItem value="student">Student</MenuItem>
            <MenuItem value="college_admin">College Admin</MenuItem>
          </TextField>

          <TextField
            fullWidth
            name="password"
            label="Password"
            placeholder="Create a password"
            required
            type={showPwd ? "text" : "password"}
            value={formData.password}
            onChange={handleChange}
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

          <TextField
            fullWidth
            label="Confirm Password"
            placeholder="Confirm your password"
            required
            type={showConfirmPwd ? "text" : "password"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            error={!passwordsMatch}
            helperText={!passwordsMatch ? "Passwords do not match" : " "}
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
                    onClick={() => setShowConfirmPwd((s) => !s)}
                    aria-label={
                      showConfirmPwd ? "Hide confirm password" : "Show confirm password"
                    }
                  >
                    {showConfirmPwd ? (
                      <VisibilityOffRoundedIcon fontSize="small" />
                    ) : (
                      <VisibilityRoundedIcon fontSize="small" />
                    )}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <Button
            type="submit"
            className={styles.primaryBtn}
            variant="contained"
            disableElevation
            disabled={loading || !passwordsMatch}
          >
            {loading ? "Creating..." : "Create Account"}
          </Button>

          <p className={styles.footerText}>
            Already have an account? <a href="/">Sign in</a>
          </p>
        </div>
      </form>
    </div>
  );
};

export default Register;
