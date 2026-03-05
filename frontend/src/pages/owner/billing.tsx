import {
  Typography, Paper, Box, Table, TableHead, TableRow, TableCell, TableBody,
  Button, Tooltip, Chip, Grid, Card, CardContent,
} from "@mui/material";
import { Check, Close, Star } from "@mui/icons-material";
import OwnerLayout from "@/components/OwnerLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { billingData } from "@/data/billing";

export default function BillingPage() {
  const { lang, t } = useLanguage();
  const data = billingData[lang] || billingData.ja;

  return (
    <OwnerLayout>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>{t("planBilling")}</Typography>

      {/* Current Plan */}
      <Paper sx={{ p: 3, borderRadius: 2, mb: 4, bgcolor: "#E8F5E9", border: "2px solid #06C755" }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Star sx={{ color: "#06C755", fontSize: 32 }} />
          <Box>
            <Typography variant="h6" fontWeight={700}>{t("currentPlan")}: {data.currentPlan}</Typography>
            <Typography variant="body1" color="text.secondary">{data.monthlyPrice}</Typography>
          </Box>
        </Box>
      </Paper>

      {/* Plan Comparison */}
      <Grid container spacing={2} sx={{ mb: 4 }}>
        {data.plans.map((plan) => (
          <Grid item xs={12} md={4} key={plan.name}>
            <Card sx={{
              borderRadius: 2,
              border: plan.name === data.currentPlan ? "2px solid #06C755" : "1px solid #e0e0e0",
              height: "100%",
            }}>
              <CardContent sx={{ textAlign: "center" }}>
                {plan.name === data.currentPlan && (
                  <Chip label={t("currentPlan")} size="small" sx={{ bgcolor: "#06C755", color: "#fff", mb: 1 }} />
                )}
                <Typography variant="h5" fontWeight={700} sx={{ mb: 1 }}>{plan.name}</Typography>
                <Typography variant="h6" color="primary" fontWeight={700} sx={{ mb: 2 }}>{plan.price}</Typography>

                <Box sx={{ textAlign: "left" }}>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                    <Typography variant="body2">{t("membersLimit")}: {plan.members}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                    <Typography variant="body2">{t("trainersLimit")}: {plan.trainers}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                    {plan.aiAnalysis ? <Check sx={{ color: "#4CAF50", fontSize: 18 }} /> : <Close sx={{ color: "#999", fontSize: 18 }} />}
                    <Typography variant="body2">{t("aiAnalysisFeature")}</Typography>
                  </Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                    {plan.fullAuto ? <Check sx={{ color: "#4CAF50", fontSize: 18 }} /> : <Close sx={{ color: "#999", fontSize: 18 }} />}
                    <Typography variant="body2">{t("fullAutoFeature")}</Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Tooltip title={t("protoMessage")}>
        <span>
          <Button variant="outlined" disabled sx={{ mb: 4 }}>{t("changePlan")}</Button>
        </span>
      </Tooltip>

      {/* Invoice History */}
      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>{t("invoiceHistory")}</Typography>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>{t("date")}</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>{t("amount")}</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>{t("status")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {data.invoices.map((inv, i) => (
              <TableRow key={i}>
                <TableCell>{inv.date}</TableCell>
                <TableCell>{inv.amount}</TableCell>
                <TableCell>
                  <Chip label={inv.status} size="small" sx={{ bgcolor: "#E8F5E9", color: "#2E7D32" }} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </OwnerLayout>
  );
}
