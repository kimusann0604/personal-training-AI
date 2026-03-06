import { useEffect, useState, useMemo } from "react";
import {
  Box, Typography, Paper, Button, IconButton, Dialog, DialogTitle,
  DialogContent, DialogActions, Select, MenuItem, FormControl,
  InputLabel, Snackbar, Alert, Chip,
} from "@mui/material";
import { ChevronLeft, ChevronRight, Add, Close } from "@mui/icons-material";
import TrainerLayout from "@/components/TrainerLayout";
import { useLanguage } from "@/contexts/LanguageContext";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface ReservationItem {
  id: number;
  trainer_id: number;
  member_id: number;
  member_name: string;
  date: string;
  start_hour: number;
  status: string;
}

interface MemberOption {
  id: number;
  name: string;
}

interface ScheduleDay {
  day_of_week: number;
  start_hour: number;
  end_hour: number;
  is_active: boolean;
}

const SLOT_COLORS = ["#E3F2FD", "#FCE4EC", "#FFF9C4", "#E8F5E9", "#F3E5F5"];
const DAY_KEYS_JA = ["日", "月", "火", "水", "木", "金", "土"];

function getMonday(d: Date): Date {
  const date = new Date(d);
  const day = date.getDay();
  const diff = date.getDate() - day + (day === 0 ? -6 : 1);
  date.setDate(diff);
  date.setHours(0, 0, 0, 0);
  return date;
}

function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${dd}`;
}

export default function ReservationsPage() {
  const { t } = useLanguage();
  const [weekStart, setWeekStart] = useState(() => getMonday(new Date()));
  const [reservations, setReservations] = useState<ReservationItem[]>([]);
  const [schedule, setSchedule] = useState<ScheduleDay[]>([]);
  const [members, setMembers] = useState<MemberOption[]>([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newRes, setNewRes] = useState({ member_id: 0, date: "", start_hour: 0 });
  const [snack, setSnack] = useState({ open: false, message: "", severity: "success" as "success" | "error" });

  const weekDates = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const d = new Date(weekStart);
      d.setDate(d.getDate() + i);
      return d;
    });
  }, [weekStart]);

  const dateFrom = formatDate(weekDates[0]);
  const dateTo = formatDate(weekDates[6]);

  const fetchReservations = () => {
    fetch(`${API}/api/trainer/1/reservations?date_from=${dateFrom}&date_to=${dateTo}`)
      .then((r) => r.json())
      .then(setReservations)
      .catch(() => {});
  };

  useEffect(() => {
    fetchReservations();
    fetch(`${API}/api/trainer/1/schedule`)
      .then((r) => r.json())
      .then(setSchedule)
      .catch(() => {});
    fetch(`${API}/api/trainer/1/members`)
      .then((r) => r.json())
      .then((data: any[]) => setMembers(data.map((m) => ({ id: m.id, name: m.name }))))
      .catch(() => {});
  }, [dateFrom, dateTo]);

  // Compute display hours from schedule
  const { minHour, maxHour } = useMemo(() => {
    const active = schedule.filter((s) => s.is_active);
    if (active.length === 0) return { minHour: 9, maxHour: 18 };
    return {
      minHour: Math.min(...active.map((s) => s.start_hour)),
      maxHour: Math.max(...active.map((s) => s.end_hour)),
    };
  }, [schedule]);

  const hours = useMemo(() => {
    return Array.from({ length: maxHour - minHour }, (_, i) => minHour + i);
  }, [minHour, maxHour]);

  const prevWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() - 7);
    setWeekStart(d);
  };

  const nextWeek = () => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + 7);
    setWeekStart(d);
  };

  const goToday = () => setWeekStart(getMonday(new Date()));

  const getResForSlot = (date: string, hour: number): ReservationItem | undefined => {
    return reservations.find(
      (r) => r.date === date && r.start_hour === hour && r.status === "confirmed"
    );
  };

  const handleAddClick = (date: string, hour: number) => {
    setNewRes({ member_id: members[0]?.id || 0, date, start_hour: hour });
    setDialogOpen(true);
  };

  const handleCreate = async () => {
    if (!newRes.member_id) return;
    const resp = await fetch(`${API}/api/trainer/1/reservations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newRes),
    });
    if (resp.ok) {
      setSnack({ open: true, message: t("reservationCreated"), severity: "success" });
      fetchReservations();
    } else {
      setSnack({ open: true, message: t("slotBooked"), severity: "error" });
    }
    setDialogOpen(false);
  };

  const handleCancel = async (id: number) => {
    await fetch(`${API}/api/reservations/${id}/cancel`, { method: "PUT" });
    setSnack({ open: true, message: t("reservationCancelled"), severity: "success" });
    fetchReservations();
  };

  const isSlotActive = (date: Date, hour: number): boolean => {
    const dow = (date.getDay() + 6) % 7; // JS Sun=0 → Mon=0
    const s = schedule.find((sc) => sc.day_of_week === dow);
    return !!s && s.is_active && hour >= s.start_hour && hour < s.end_hour;
  };

  return (
    <TrainerLayout>
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
        <Typography variant="h5" fontWeight={700}>
          {t("reservationManagement")}
        </Typography>
        <Box display="flex" alignItems="center" gap={1}>
          <IconButton onClick={prevWeek} size="small">
            <ChevronLeft />
          </IconButton>
          <Button size="small" onClick={goToday}>
            {t("thisWeek")}
          </Button>
          <IconButton onClick={nextWeek} size="small">
            <ChevronRight />
          </IconButton>
        </Box>
      </Box>

      <Paper sx={{ overflow: "auto" }}>
        <Box sx={{ display: "grid", gridTemplateColumns: "60px repeat(7, 1fr)", minWidth: 800 }}>
          {/* Header row */}
          <Box sx={{ p: 1, borderBottom: "2px solid #e0e0e0", bgcolor: "#fafafa" }} />
          {weekDates.map((d, i) => {
            const isToday = formatDate(d) === formatDate(new Date());
            return (
              <Box
                key={i}
                sx={{
                  p: 1,
                  textAlign: "center",
                  borderBottom: "2px solid #e0e0e0",
                  bgcolor: isToday ? "#E8F5E9" : "#fafafa",
                  fontWeight: 600,
                }}
              >
                <Typography variant="body2" fontWeight={600}>
                  {DAY_KEYS_JA[d.getDay()]}
                </Typography>
                <Typography variant="body2" color={isToday ? "#06C755" : "text.secondary"}>
                  {d.getMonth() + 1}/{d.getDate()}
                </Typography>
              </Box>
            );
          })}

          {/* Time rows */}
          {hours.map((hour) => (
            <>
              <Box
                key={`h-${hour}`}
                sx={{
                  p: 1,
                  borderBottom: "1px solid #eee",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  bgcolor: "#fafafa",
                }}
              >
                <Typography variant="caption" color="text.secondary">
                  {hour}:00
                </Typography>
              </Box>
              {weekDates.map((d, di) => {
                const dateStr = formatDate(d);
                const res = getResForSlot(dateStr, hour);
                const active = isSlotActive(d, hour);

                return (
                  <Box
                    key={`${hour}-${di}`}
                    sx={{
                      p: 0.5,
                      borderBottom: "1px solid #eee",
                      borderLeft: "1px solid #f0f0f0",
                      minHeight: 48,
                      bgcolor: active ? "#fff" : "#f5f5f5",
                      position: "relative",
                      cursor: active && !res ? "pointer" : "default",
                      "&:hover": active && !res ? { bgcolor: "#f0f8f0" } : {},
                    }}
                    onClick={() => {
                      if (active && !res) handleAddClick(dateStr, hour);
                    }}
                  >
                    {res ? (
                      <Box
                        sx={{
                          bgcolor: SLOT_COLORS[res.member_id % SLOT_COLORS.length],
                          borderRadius: 1,
                          p: 0.5,
                          height: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                        }}
                      >
                        <Typography variant="caption" fontWeight={600} noWrap sx={{ flex: 1 }}>
                          {res.member_name}
                        </Typography>
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCancel(res.id);
                          }}
                          sx={{ p: 0.25 }}
                        >
                          <Close sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Box>
                    ) : active ? (
                      <Box
                        sx={{
                          height: "100%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          opacity: 0,
                          "&:hover": { opacity: 0.5 },
                        }}
                      >
                        <Add sx={{ fontSize: 16, color: "#999" }} />
                      </Box>
                    ) : null}
                  </Box>
                );
              })}
            </>
          ))}
        </Box>
      </Paper>

      {/* Add reservation dialog */}
      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>{t("addReservation")}</DialogTitle>
        <DialogContent>
          <Box mt={1} display="flex" flexDirection="column" gap={2}>
            <Typography variant="body2">
              {newRes.date} {newRes.start_hour}:00〜{newRes.start_hour + 1}:00
            </Typography>
            <FormControl fullWidth size="small">
              <InputLabel>{t("selectMember")}</InputLabel>
              <Select
                value={newRes.member_id}
                label={t("selectMember")}
                onChange={(e) => setNewRes((p) => ({ ...p, member_id: Number(e.target.value) }))}
              >
                {members.map((m) => (
                  <MenuItem key={m.id} value={m.id}>
                    {m.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>{t("cancel")}</Button>
          <Button
            variant="contained"
            onClick={handleCreate}
            sx={{ bgcolor: "#06C755", "&:hover": { bgcolor: "#05a847" } }}
          >
            {t("addReservation")}
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={snack.open}
        autoHideDuration={3000}
        onClose={() => setSnack((s) => ({ ...s, open: false }))}
      >
        <Alert
          severity={snack.severity}
          onClose={() => setSnack((s) => ({ ...s, open: false }))}
        >
          {snack.message}
        </Alert>
      </Snackbar>
    </TrainerLayout>
  );
}
