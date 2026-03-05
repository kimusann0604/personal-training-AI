import { useState, useEffect } from "react";
import {
  Box, Typography, TextField, Select, MenuItem, FormControl, InputLabel,
  Slider, Switch, FormControlLabel, Checkbox, FormGroup, Button, Snackbar, Paper,
} from "@mui/material";
import { Save } from "@mui/icons-material";
import TrainerLayout from "@/components/TrainerLayout";
import { useLanguage } from "@/contexts/LanguageContext";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function TrainerSettingsPage() {
  const { t } = useLanguage();
  const [settings, setSettings] = useState({
    tone_style: "friendly",
    first_person: "僕",
    suffix_pattern: "だよ・だね",
    emoji_frequency: 3,
    response_length: "medium",
    meal_strictness: "normal",
    ai_mode: "semi_auto",
    auto_categories: ["meal", "reservation", "question", "admin", "motivation"],
  });
  const [fullAutoAllowed, setFullAutoAllowed] = useState(true);
  const [snackOpen, setSnackOpen] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/trainer/1/settings`)
      .then((r) => r.json())
      .then((d) => setSettings(d))
      .catch(() => {});
    fetch(`${API}/api/gym/1/settings`)
      .then((r) => r.json())
      .then((d) => setFullAutoAllowed(d.full_auto_allowed))
      .catch(() => {});
  }, []);

  const handleSave = async () => {
    await fetch(`${API}/api/trainer/1/settings`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    setSnackOpen(true);
  };

  const toggleCategory = (cat: string) => {
    setSettings((prev) => ({
      ...prev,
      auto_categories: prev.auto_categories.includes(cat)
        ? prev.auto_categories.filter((c) => c !== cat)
        : [...prev.auto_categories, cat],
    }));
  };

  const categories = [
    { key: "meal", label: t("catMeal") },
    { key: "reservation", label: t("catReservation") },
    { key: "question", label: t("catQuestion") },
    { key: "admin", label: t("catAdmin") },
    { key: "motivation", label: t("catMotivation") },
  ];

  return (
    <TrainerLayout>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>{t("aiSettings")}</Typography>
      <Paper sx={{ p: 3, borderRadius: 2, maxWidth: 600 }}>
        <FormControl fullWidth sx={{ mb: 3 }}>
          <InputLabel>{t("toneStyle")}</InputLabel>
          <Select value={settings.tone_style} label={t("toneStyle")} onChange={(e) => setSettings({ ...settings, tone_style: e.target.value })}>
            <MenuItem value="polite">{t("polite")}</MenuItem>
            <MenuItem value="friendly">{t("friendly")}</MenuItem>
            <MenuItem value="passionate">{t("passionate")}</MenuItem>
            <MenuItem value="big_sister">{t("bigSister")}</MenuItem>
          </Select>
        </FormControl>

        <TextField fullWidth label={t("firstPerson")} value={settings.first_person} onChange={(e) => setSettings({ ...settings, first_person: e.target.value })} sx={{ mb: 3 }} />
        <TextField fullWidth label={t("suffixPattern")} value={settings.suffix_pattern} onChange={(e) => setSettings({ ...settings, suffix_pattern: e.target.value })} sx={{ mb: 3 }} />

        <Box sx={{ mb: 3 }}>
          <Typography variant="body2" color="text.secondary" gutterBottom>{t("emojiFrequency")}: {settings.emoji_frequency}</Typography>
          <Slider value={settings.emoji_frequency} min={0} max={5} step={1} onChange={(_, v) => setSettings({ ...settings, emoji_frequency: v as number })} marks sx={{ color: "#06C755" }} />
        </Box>

        <FormControl fullWidth sx={{ mb: 3 }}>
          <InputLabel>{t("responseLength")}</InputLabel>
          <Select value={settings.response_length} label={t("responseLength")} onChange={(e) => setSettings({ ...settings, response_length: e.target.value })}>
            <MenuItem value="short">{t("short")}</MenuItem>
            <MenuItem value="medium">{t("medium")}</MenuItem>
            <MenuItem value="long">{t("long")}</MenuItem>
          </Select>
        </FormControl>

        <FormControl fullWidth sx={{ mb: 3 }}>
          <InputLabel>{t("mealStrictness")}</InputLabel>
          <Select value={settings.meal_strictness} label={t("mealStrictness")} onChange={(e) => setSettings({ ...settings, meal_strictness: e.target.value })}>
            <MenuItem value="gentle">{t("gentle")}</MenuItem>
            <MenuItem value="normal">{t("normal")}</MenuItem>
            <MenuItem value="strict">{t("strict")}</MenuItem>
          </Select>
        </FormControl>

        <FormControlLabel
          control={
            <Switch
              checked={settings.ai_mode === "full_auto"}
              onChange={(e) => setSettings({ ...settings, ai_mode: e.target.checked ? "full_auto" : "semi_auto" })}
              disabled={!fullAutoAllowed}
              color="primary"
            />
          }
          label={`${t("aiMode")}: ${settings.ai_mode === "semi_auto" ? t("semiAuto") : t("fullAuto")}`}
          sx={{ mb: 3, display: "block" }}
        />

        <Typography variant="body2" color="text.secondary" gutterBottom>{t("autoCategories")}</Typography>
        <FormGroup sx={{ mb: 3 }}>
          {categories.map((cat) => (
            <FormControlLabel
              key={cat.key}
              control={<Checkbox checked={settings.auto_categories.includes(cat.key)} onChange={() => toggleCategory(cat.key)} sx={{ color: "#06C755", "&.Mui-checked": { color: "#06C755" } }} />}
              label={cat.label}
            />
          ))}
        </FormGroup>

        <Button variant="contained" startIcon={<Save />} onClick={handleSave} sx={{ bgcolor: "#06C755", "&:hover": { bgcolor: "#05a648" }, textTransform: "none" }}>
          {t("save")}
        </Button>
      </Paper>

      <Snackbar open={snackOpen} autoHideDuration={3000} onClose={() => setSnackOpen(false)} message={t("saved")} />
    </TrainerLayout>
  );
}
