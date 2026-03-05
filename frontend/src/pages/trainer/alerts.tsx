import { Typography } from "@mui/material";
import TrainerLayout from "@/components/TrainerLayout";
import ChurnAlertCard from "@/components/ChurnAlertCard";
import { useLanguage } from "@/contexts/LanguageContext";
import { churnAlerts } from "@/data/churnAlerts";

export default function AlertsPage() {
  const { lang, t } = useLanguage();
  const alerts = churnAlerts[lang] || churnAlerts.ja;

  return (
    <TrainerLayout>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>{t("churnAlerts")}</Typography>
      {alerts.map((alert) => (
        <ChurnAlertCard key={alert.memberId} alert={alert} />
      ))}
    </TrainerLayout>
  );
}
