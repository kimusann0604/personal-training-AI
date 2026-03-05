import { Box, Card, CardContent, Typography, LinearProgress, Chip } from "@mui/material";
import { CheckCircle, Warning, Cancel } from "@mui/icons-material";
import { MealEntry } from "@/data/mealAnalysis";
import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  meal: MealEntry;
  targetP: number;
  targetF: number;
  targetC: number;
  targetCalories: number;
}

export default function MealAnalysisCard({ meal, targetP, targetF, targetC, targetCalories }: Props) {
  const { t } = useLanguage();

  const statusIcon = {
    on_track: <CheckCircle sx={{ color: "#4CAF50", fontSize: 18 }} />,
    over_carbs: <Warning sx={{ color: "#FF9800", fontSize: 18 }} />,
    over_fat: <Warning sx={{ color: "#FF9800", fontSize: 18 }} />,
    over_calories: <Cancel sx={{ color: "#F44336", fontSize: 18 }} />,
    low_protein: <Cancel sx={{ color: "#F44336", fontSize: 18 }} />,
  };

  const statusLabel = {
    on_track: t("onTrack"),
    over_carbs: `${t("carbs")} ${t("over")}`,
    over_fat: `${t("fat")} ${t("over")}`,
    over_calories: `${t("calories")} ${t("over")}`,
    low_protein: `${t("protein")} ${t("under")}`,
  };

  const PFCBar = ({ label, value, target, color }: { label: string; value: number; target: number; color: string }) => (
    <Box sx={{ mb: 1 }}>
      <Box sx={{ display: "flex", justifyContent: "space-between", mb: 0.3 }}>
        <Typography variant="caption">{label}</Typography>
        <Typography variant="caption">{value}g / {target}g</Typography>
      </Box>
      <LinearProgress
        variant="determinate"
        value={Math.min((value / target) * 100, 100)}
        sx={{ height: 8, borderRadius: 4, bgcolor: "#eee", "& .MuiLinearProgress-bar": { bgcolor: color, borderRadius: 4 } }}
      />
    </Box>
  );

  const calDiff = meal.calories - targetCalories;

  return (
    <Card sx={{ borderRadius: 2, border: "1px solid #e0e0e0" }}>
      <CardContent>
        <Box sx={{ display: "flex", gap: 2 }}>
          <img src={meal.imageUrl} alt={meal.mealType} style={{ width: 100, height: 75, objectFit: "cover", borderRadius: 8 }} />
          <Box sx={{ flex: 1 }}>
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 0.5 }}>
              <Typography variant="subtitle2" fontWeight={700}>{meal.mealType}</Typography>
              <Typography variant="caption" color="text.secondary">{meal.date}</Typography>
              <Chip
                icon={statusIcon[meal.status]}
                label={statusLabel[meal.status]}
                size="small"
                sx={{ height: 24, fontSize: 11 }}
              />
            </Box>
            <Typography variant="h5" fontWeight={700} sx={{ color: "#333" }}>
              {meal.calories} <Typography component="span" variant="body2" color="text.secondary">kcal</Typography>
              {calDiff !== 0 && (
                <Typography component="span" variant="body2" sx={{ ml: 1, color: calDiff > 0 ? "#F44336" : "#4CAF50" }}>
                  ({calDiff > 0 ? "+" : ""}{calDiff} kcal)
                </Typography>
              )}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ mt: 2 }}>
          <PFCBar label={t("protein")} value={meal.protein} target={targetP} color="#2196F3" />
          <PFCBar label={t("fat")} value={meal.fat} target={targetF} color="#F44336" />
          <PFCBar label={t("carbs")} value={meal.carbs} target={targetC} color="#FF9800" />
        </Box>

        <Box sx={{ mt: 1.5, p: 1.5, bgcolor: "#F5F5F5", borderRadius: 1 }}>
          <Typography variant="body2" color="text.secondary">{meal.advice}</Typography>
        </Box>
      </CardContent>
    </Card>
  );
}
