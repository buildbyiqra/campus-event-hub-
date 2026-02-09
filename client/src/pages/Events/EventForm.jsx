import { useMemo, useState } from "react";
import API from "../../api/axios";
import styles from "./EventForm.module.css";
import { useNavigate } from "react-router-dom";

// MUI
import TextField from "@mui/material/TextField";
import Button from "@mui/material/Button";
import Chip from "@mui/material/Chip";
import IconButton from "@mui/material/IconButton";
import InputAdornment from "@mui/material/InputAdornment";
import Divider from "@mui/material/Divider";

// Icons
import CloseRoundedIcon from "@mui/icons-material/CloseRounded";
import TitleRoundedIcon from "@mui/icons-material/TitleRounded";
import NotesRoundedIcon from "@mui/icons-material/NotesRounded";
import CategoryRoundedIcon from "@mui/icons-material/CategoryRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import EventRoundedIcon from "@mui/icons-material/EventRounded";
import SaveRoundedIcon from "@mui/icons-material/SaveRounded";

const EventForm = ({ onClose }) => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    location: "",
    start_date: "",
    end_date: "",
  });

  const [coverUrl, setCoverUrl] = useState(
    "https://images.unsplash.com/photo-1492684223066-81342ee5ff30?auto=format&fit=crop&w=1400&q=80"
  );
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  };

  const canSubmit = useMemo(() => {
    return (
      form.title.trim() &&
      form.description.trim() &&
      form.category.trim() &&
      form.location.trim() &&
      form.start_date &&
      form.end_date
    );
  }, [form]);

  // ✅ IMPORTANT: if opened via ROUTE, onClose is undefined -> fallback navigation
  const handleClose = () => {
    if (typeof onClose === "function") return onClose();
    navigate("/admin/dashboard");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;

    setSaving(true);
    try {
      await API.post("/events", form);

      // ✅ After create: go back to dashboard + refresh
      if (typeof onClose === "function") {
        onClose();
      } else {
        navigate("/admin/dashboard", { state: { refresh: true } });
      }
    } catch (err) {
      alert(err.response?.data?.message || "Failed to create event");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className={styles.backdrop} role="dialog" aria-modal="true">
      <div className={styles.modal}>
        <div className={styles.cover} style={{ backgroundImage: `url(${coverUrl})` }}>
          <div className={styles.coverOverlay} />
          <IconButton className={styles.closeBtn} onClick={handleClose} aria-label="Close">
            <CloseRoundedIcon />
          </IconButton>

          <div className={styles.coverChips}>
            {form.category?.trim() && (
              <Chip size="small" label={form.category.trim()} className={styles.tagChip} />
            )}
            <Chip size="small" label="new" className={styles.statusChip} />
          </div>
        </div>

        <div className={styles.body}>
          <div className={styles.headerRow}>
            <div className={styles.headerText}>
              <div className={styles.modalTitle}>Create New Event</div>
              <div className={styles.modalSub}>Fill the details to publish your event</div>
            </div>

            <div className={styles.rightActions}>
              <TextField
                size="small"
                label="Cover Image URL (optional)"
                value={coverUrl}
                onChange={(e) => setCoverUrl(e.target.value)}
                className={styles.coverInput}
              />
            </div>
          </div>

          <Divider />

          <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.grid}>
              <TextField
                fullWidth
                name="title"
                label="Event Title"
                value={form.title}
                onChange={handleChange}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <TitleRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                name="category"
                label="Category"
                value={form.category}
                onChange={handleChange}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <CategoryRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                name="location"
                label="Location"
                value={form.location}
                onChange={handleChange}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <LocationOnRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                type="datetime-local"
                name="start_date"
                label="Start Date & Time"
                value={form.start_date}
                onChange={handleChange}
                required
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EventRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                type="datetime-local"
                name="end_date"
                label="End Date & Time"
                value={form.end_date}
                onChange={handleChange}
                required
                InputLabelProps={{ shrink: true }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <EventRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />

              <TextField
                fullWidth
                multiline
                minRows={5}
                name="description"
                label="Description"
                value={form.description}
                onChange={handleChange}
                required
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <NotesRoundedIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
              />
            </div>

            <div className={styles.footer}>
              <Button type="button" variant="outlined" onClick={handleClose} className={styles.secondaryBtn}>
                Cancel
              </Button>

              <Button
                type="submit"
                variant="contained"
                disableElevation
                className={styles.primaryBtn}
                disabled={!canSubmit || saving}
                startIcon={<SaveRoundedIcon />}
              >
                {saving ? "Creating..." : "Create Event"}
              </Button>
            </div>

            <div className={styles.helperRow}>
              <div className={styles.helperText}>
                Tip: Use a short category like <strong>cultural</strong>, <strong>tech</strong>, <strong>sports</strong>.
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default EventForm;
