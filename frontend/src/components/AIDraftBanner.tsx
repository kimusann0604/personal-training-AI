import { useState, useRef } from "react";
import { Box, Typography, TextField, Button, Stack } from "@mui/material";
import { SmartToy, Check, Edit as EditIcon, Delete } from "@mui/icons-material";
import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  draftText: string;
  onApprove: (text: string) => void;
  onDiscard: () => void;
}

export default function AIDraftBanner({ draftText, onApprove, onDiscard }: Props) {
  const { t } = useLanguage();
  const [text, setText] = useState(draftText);
  const [editing, setEditing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleEdit = () => {
    setEditing(true);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  return (
    <Box
      sx={{
        bgcolor: "#FFF9C4",
        borderTop: "2px solid #FFE082",
        p: 2,
        position: "sticky",
        bottom: 0,
      }}
    >
      <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
        <SmartToy sx={{ color: "#F57F17", fontSize: 20 }} />
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#F57F17" }}>
          {t("aiDraft")}
        </Typography>
      </Box>

      <TextField
        inputRef={inputRef}
        multiline
        fullWidth
        minRows={2}
        maxRows={6}
        value={text}
        onChange={(e) => setText(e.target.value)}
        disabled={!editing}
        sx={{
          mb: 1.5,
          "& .MuiOutlinedInput-root": {
            bgcolor: editing ? "#fff" : "#FFFDE7",
            fontSize: 14,
          },
        }}
      />

      <Stack direction="row" spacing={1}>
        <Button
          variant="contained"
          startIcon={<Check />}
          onClick={() => onApprove(text)}
          sx={{ bgcolor: "#06C755", "&:hover": { bgcolor: "#05a648" }, textTransform: "none" }}
        >
          {t("approve")}
        </Button>
        <Button
          variant="outlined"
          startIcon={<EditIcon />}
          onClick={handleEdit}
          sx={{ borderColor: "#2196F3", color: "#2196F3", textTransform: "none" }}
        >
          {t("edit")}
        </Button>
        <Button
          variant="text"
          startIcon={<Delete />}
          onClick={onDiscard}
          sx={{ color: "#999", textTransform: "none" }}
        >
          {t("discard")}
        </Button>
      </Stack>
    </Box>
  );
}
