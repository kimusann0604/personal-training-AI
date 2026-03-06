import { useEffect, useState } from "react";
import {
  Box, Typography, Paper, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, Checkbox, Select, MenuItem, Button, Snackbar, Alert,
} from "@mui/material";
import TrainerLayout from "@/components/TrainerLayout";
import { useLanguage } from "@/contexts/LanguageContext";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface ScheduleDay {
  day_of_week: number;
  start_hour: number;
  end_hour: number;
  is_active: boolean;
}

const DAY_KEYS = ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"] as const;
const HOURS = Array.from({ length: 15 }, (_, i) => i + 6); // 6:00 ~ 20:00

export default function SchedulePage() {
  const { t } = useLanguage();
  const [schedules, setSchedules] = useState<ScheduleDay[]>(
    Array.from({ length: 7 }, (_, i) => ({
      day_of_week: i,
      start_hour: 10,
      end_hour: 20,
      is_active: i < 5,
    }))
  );
  const [snackOpen, setSnackOpen] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/trainer/1/schedule`)
      .then((r) => r.json())
      .then((data: ScheduleDay[]) => {
        if (data.length === 7) setSchedules(data);
      })
      .catch(() => {});
  }, []);

  const updateDay = (idx: number, field: keyof ScheduleDay, value: number | boolean) => {
    setSchedules((prev) =>
      prev.map((s, i) => (i === idx ? { ...s, [field]: value } : s))
    );
  };

  const handleSave = async () => {
    await fetch(`${API}/api/trainer/1/schedule`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ schedules }),
    });
    setSnackOpen(true);
  };

  return (
    <TrainerLayout>
      <Typography variant="h5" fontWeight={700} gutterBottom>
        {t("scheduleSettings")}
      </Typography>

      <TableContainer component={Paper} sx={{ maxWidth: 700 }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t("active")}</TableCell>
              <TableCell>曜日</TableCell>
              <TableCell>{t("startHour")}</TableCell>
              <TableCell>{t("endHour")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {schedules.map((s, idx) => (
              <TableRow key={s.day_of_week}>
                <TableCell>
                  <Checkbox
                    checked={s.is_active}
                    onChange={(e) => updateDay(idx, "is_active", e.target.checked)}
                  />
                </TableCell>
                <TableCell sx={{ fontWeight: 600 }}>
                  {t(DAY_KEYS[s.day_of_week])}
                </TableCell>
                <TableCell>
                  <Select
                    size="small"
                    value={s.start_hour}
                    onChange={(e) => updateDay(idx, "start_hour", Number(e.target.value))}
                    disabled={!s.is_active}
                    sx={{ minWidth: 90 }}
                  >
                    {HOURS.map((h) => (
                      <MenuItem key={h} value={h}>
                        {h}:00
                      </MenuItem>
                    ))}
                  </Select>
                </TableCell>
                <TableCell>
                  <Select
                    size="small"
                    value={s.end_hour}
                    onChange={(e) => updateDay(idx, "end_hour", Number(e.target.value))}
                    disabled={!s.is_active}
                    sx={{ minWidth: 90 }}
                  >
                    {HOURS.map((h) => (
                      <MenuItem key={h} value={h}>
                        {h}:00
                      </MenuItem>
                    ))}
                  </Select>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Box mt={3}>
        <Button
          variant="contained"
          onClick={handleSave}
          sx={{ bgcolor: "#06C755", "&:hover": { bgcolor: "#05a847" } }}
        >
          {t("save")}
        </Button>
      </Box>

      <Snackbar open={snackOpen} autoHideDuration={3000} onClose={() => setSnackOpen(false)}>
        <Alert severity="success" onClose={() => setSnackOpen(false)}>
          {t("scheduleSaved")}
        </Alert>
      </Snackbar>
    </TrainerLayout>
  );
}
