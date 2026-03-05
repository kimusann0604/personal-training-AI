import { useState } from "react";
import { Card, CardContent, Box, Typography, Avatar, Chip, Button, Snackbar } from "@mui/material";
import { Send } from "@mui/icons-material";
import { ChurnAlert } from "@/data/churnAlerts";
import { useLanguage } from "@/contexts/LanguageContext";

export default function ChurnAlertCard({ alert }: { alert: ChurnAlert }) {
  const { t } = useLanguage();
  const [sent, setSent] = useState(false);

  const riskColor = { high: "#F44336", medium: "#FF9800", low: "#4CAF50" }[alert.riskLevel];
  const riskLabel = { high: t("riskHigh"), medium: t("riskMedium"), low: t("riskLow") }[alert.riskLevel];

  return (
    <>
      <Card sx={{ borderRadius: 2, border: `2px solid ${riskColor}22`, mb: 2 }}>
        <CardContent>
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 2 }}>
            <Avatar src={alert.avatar} sx={{ width: 48, height: 48 }} />
            <Box sx={{ flex: 1 }}>
              <Typography variant="subtitle1" fontWeight={700}>{alert.memberName}</Typography>
            </Box>
            <Chip
              label={`${riskLabel} ${alert.riskScore}%`}
              sx={{ bgcolor: riskColor, color: "#fff", fontWeight: 700 }}
            />
          </Box>

          <Typography variant="subtitle2" fontWeight={600} sx={{ mb: 1 }}>
            {t("riskFactors")}
          </Typography>
          <Box component="ul" sx={{ m: 0, pl: 2, mb: 2 }}>
            {alert.factors.map((f, i) => (
              <Typography component="li" variant="body2" key={i} sx={{ mb: 0.5, color: "#666" }}>
                {f}
              </Typography>
            ))}
          </Box>

          <Box sx={{ p: 1.5, bgcolor: "#F5F5F5", borderRadius: 1, mb: 2 }}>
            <Typography variant="body2">{alert.suggestedMessage}</Typography>
          </Box>

          <Button
            variant="contained"
            startIcon={<Send />}
            onClick={() => setSent(true)}
            disabled={sent}
            sx={{ bgcolor: "#06C755", "&:hover": { bgcolor: "#05a648" }, textTransform: "none" }}
          >
            {sent ? t("messageSent") : t("sendThisMessage")}
          </Button>
        </CardContent>
      </Card>
      <Snackbar open={sent} autoHideDuration={3000} onClose={() => setSent(false)} message={t("messageSent")} />
    </>
  );
}
