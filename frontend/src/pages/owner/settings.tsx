import { useState, useEffect } from "react";
import { Typography, Paper, TextField, Switch, FormControlLabel, Button, Snackbar, Box, Chip } from "@mui/material";
import { Save, Link as LinkIcon, LinkOff } from "@mui/icons-material";
import OwnerLayout from "@/components/OwnerLayout";
import { useLanguage } from "@/contexts/LanguageContext";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function GymSettingsPage() {
  const { t } = useLanguage();
  const [settings, setSettings] = useState({
    gym_name: "FitLife パーソナルジム",
    line_connected: true,
    full_auto_allowed: true,
  });
  const [snackOpen, setSnackOpen] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/gym/1/settings`)
      .then((r) => r.json())
      .then((d) => setSettings({
        gym_name: d.gym_name,
        line_connected: d.line_connected,
        full_auto_allowed: d.full_auto_allowed,
      }))
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    await fetch(`${API}/api/gym/1/settings`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSnackOpen(true);
  };

  return (
    <OwnerLayout>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>{t("gymSettings")}</Typography>

      <Paper sx={{ p: 3, borderRadius: 2, maxWidth: 600 }}>
        <TextField
          fullWidth
          label={t("gymName")}
          value={settings.gym_name}
          onChange={(e) => setSettings({ ...settings, gym_name: e.target.value })}
          sx={{ mb: 3 }}
        />

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {t("lineConnection")}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            <Chip
              icon={settings.line_connected ? <LinkIcon /> : <LinkOff />}
              label={settings.line_connected ? t("connected") : t("disconnected")}
              sx={{
                bgcolor: settings.line_connected ? "#E8F5E9" : "#EEEEEE",
                color: settings.line_connected ? "#2E7D32" : "#999",
              }}
            />
            <Switch
              checked={settings.line_connected}
              onChange={(e) => setSettings({ ...settings, line_connected: e.target.checked })}
              color="primary"
            />
          </Box>
        </Box>

        <FormControlLabel
          control={
            <Switch
              checked={settings.full_auto_allowed}
              onChange={(e) => setSettings({ ...settings, full_auto_allowed: e.target.checked })}
              color="primary"
            />
          }
          label={t("fullAutoPolicy")}
          sx={{ mb: 3, display: "block" }}
        />

        <Button
          variant="contained"
          startIcon={<Save />}
          onClick={handleSave}
          sx={{ bgcolor: "#06C755", "&:hover": { bgcolor: "#05a648" }, textTransform: "none" }}
        >
          {t("save")}
        </Button>
      </Paper>

      <Snackbar open={snackOpen} autoHideDuration={3000} onClose={() => setSnackOpen(false)} message={t("saved")} />
    </OwnerLayout>
  );
}
