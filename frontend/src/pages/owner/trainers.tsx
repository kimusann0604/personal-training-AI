import { useState, useEffect } from "react";
import {
  Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody,
  Button, IconButton, Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Avatar, Chip,
} from "@mui/material";
import { Add, Delete } from "@mui/icons-material";
import OwnerLayout from "@/components/OwnerLayout";
import { useLanguage } from "@/contexts/LanguageContext";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

interface Trainer {
  id: number;
  trainer_name: string;
  avatar_url: string;
  ai_mode: string;
  gym_id: number;
}

export default function TrainerManagement() {
  const { t } = useLanguage();
  const [trainers, setTrainers] = useState<Trainer[]>([]);
  const [open, setOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [confirmDelete, setConfirmDelete] = useState<number | null>(null);

  const fetchTrainers = () => {
    fetch(`${API}/api/gym/1/trainers`)
      .then((r) => r.json())
      .then(setTrainers)
      .catch(() => {});
  };

  useEffect(() => { fetchTrainers(); }, []);

  const handleAdd = async () => {
    if (!newName.trim()) return;
    await fetch(`${API}/api/gym/1/trainers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ trainer_name: newName }),
    });
    setNewName("");
    setOpen(false);
    fetchTrainers();
  };

  const handleDelete = async (id: number) => {
    await fetch(`${API}/api/gym/1/trainers/${id}`, { method: "DELETE" });
    setConfirmDelete(null);
    fetchTrainers();
  };

  return (
    <OwnerLayout>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>{t("trainerManagement")}</Typography>

      <Button variant="contained" startIcon={<Add />} onClick={() => setOpen(true)} sx={{ mb: 2, bgcolor: "#06C755", "&:hover": { bgcolor: "#05a648" }, textTransform: "none" }}>
        {t("addTrainer")}
      </Button>

      <Paper sx={{ borderRadius: 2 }}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>{t("trainerName")}</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>{t("aiMode")}</TableCell>
              <TableCell sx={{ fontWeight: 700 }}></TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {trainers.map((tr) => (
              <TableRow key={tr.id}>
                <TableCell>
                  <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <Avatar sx={{ width: 32, height: 32, bgcolor: "#06C755" }}>{tr.trainer_name[0]}</Avatar>
                    {tr.trainer_name}
                  </div>
                </TableCell>
                <TableCell>
                  <Chip
                    label={tr.ai_mode === "semi_auto" ? t("semiAuto") : t("fullAuto")}
                    size="small"
                    sx={{ bgcolor: tr.ai_mode === "full_auto" ? "#E3F2FD" : "#E8F5E9" }}
                  />
                </TableCell>
                <TableCell align="right">
                  <IconButton color="error" onClick={() => setConfirmDelete(tr.id)}>
                    <Delete />
                  </IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>

      {/* Add Dialog */}
      <Dialog open={open} onClose={() => setOpen(false)}>
        <DialogTitle>{t("addTrainer")}</DialogTitle>
        <DialogContent>
          <TextField autoFocus label={t("trainerName")} fullWidth value={newName} onChange={(e) => setNewName(e.target.value)} sx={{ mt: 1, mb: 2 }} />
          <TextField label={t("email")} fullWidth placeholder="example@gym.com" disabled />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpen(false)}>{t("cancel")}</Button>
          <Button variant="contained" onClick={handleAdd} sx={{ bgcolor: "#06C755" }}>{t("add")}</Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={confirmDelete !== null} onClose={() => setConfirmDelete(null)}>
        <DialogTitle>{t("confirmDelete")}</DialogTitle>
        <DialogActions>
          <Button onClick={() => setConfirmDelete(null)}>{t("cancel")}</Button>
          <Button color="error" variant="contained" onClick={() => confirmDelete && handleDelete(confirmDelete)}>
            {t("deleteTrainer")}
          </Button>
        </DialogActions>
      </Dialog>
    </OwnerLayout>
  );
}
