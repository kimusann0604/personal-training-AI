import { useState } from "react";
import { Box, Tabs, Tab, Grid, Typography } from "@mui/material";
import TrainerLayout from "@/components/TrainerLayout";
import MealAnalysisCard from "@/components/MealAnalysisCard";
import { useLanguage } from "@/contexts/LanguageContext";
import { members } from "@/data/members";
import { mealAnalysis } from "@/data/mealAnalysis";

export default function MealAnalysisPage() {
  const { lang, t } = useLanguage();
  const [tab, setTab] = useState(0);
  const memberList = members[lang] || members.ja;
  const current = memberList[tab];
  const meals = (mealAnalysis[lang] || mealAnalysis.ja)[current?.id] || [];

  const avgCal = meals.length > 0 ? Math.round(meals.reduce((s, m) => s + m.calories, 0) / meals.length) : 0;

  return (
    <TrainerLayout>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 2 }}>{t("mealAnalysis")}</Typography>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
        {memberList.map((m, i) => (
          <Tab key={m.id} label={m.name} />
        ))}
      </Tabs>

      {current && (
        <>
          <Box sx={{ display: "flex", gap: 3, mb: 3 }}>
            <Box sx={{ bgcolor: "#fff", p: 2, borderRadius: 2, flex: 1, textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">{t("weeklyAvg")} {t("calories")}</Typography>
              <Typography variant="h4" fontWeight={700}>{avgCal} <Typography component="span" variant="body2">kcal</Typography></Typography>
            </Box>
            <Box sx={{ bgcolor: "#fff", p: 2, borderRadius: 2, flex: 1, textAlign: "center" }}>
              <Typography variant="body2" color="text.secondary">{t("target")} {t("calories")}</Typography>
              <Typography variant="h4" fontWeight={700}>{current.targetCalories} <Typography component="span" variant="body2">kcal</Typography></Typography>
            </Box>
          </Box>

          <Grid container spacing={2}>
            {meals.map((meal) => (
              <Grid item xs={12} md={6} key={meal.id}>
                <MealAnalysisCard
                  meal={meal}
                  targetP={current.targetP}
                  targetF={current.targetF}
                  targetC={current.targetC}
                  targetCalories={current.targetCalories}
                />
              </Grid>
            ))}
          </Grid>

          {meals.length === 0 && (
            <Typography color="text.secondary" sx={{ textAlign: "center", mt: 4 }}>
              No meal data available
            </Typography>
          )}
        </>
      )}
    </TrainerLayout>
  );
}
