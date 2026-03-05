import { Box, Grid, Typography, Paper, Table, TableHead, TableRow, TableCell, TableBody } from "@mui/material";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import OwnerLayout from "@/components/OwnerLayout";
import KPICard from "@/components/KPICard";
import { useLanguage } from "@/contexts/LanguageContext";
import { kpiData } from "@/data/kpi";

export default function OwnerDashboard() {
  const { lang, t } = useLanguage();
  const { summary, retentionTrend, memberFlow } = kpiData;
  const trainers = kpiData.trainerPerformance[lang] || kpiData.trainerPerformance.ja;

  return (
    <OwnerLayout>
      <Typography variant="h5" fontWeight={700} sx={{ mb: 3 }}>{t("kpiDashboard")}</Typography>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} md={2.4}>
          <KPICard title={t("retentionRate")} value={summary.retentionRate.value} unit="%" change={summary.retentionRate.change} changeUnit="%" />
        </Grid>
        <Grid item xs={12} md={2.4}>
          <KPICard title={t("monthlyChurn")} value={summary.monthlyChurn.value} unit={t("people")} change={summary.monthlyChurn.change} />
        </Grid>
        <Grid item xs={12} md={2.4}>
          <KPICard title={t("newMembers")} value={summary.newMembers.value} unit={t("people")} change={summary.newMembers.change} />
        </Grid>
        <Grid item xs={12} md={2.4}>
          <KPICard title={t("aiUtilization")} value={summary.aiUtilization.value} unit="%" change={summary.aiUtilization.change} changeUnit="%" />
        </Grid>
        <Grid item xs={12} md={2.4}>
          <KPICard title={t("savedHours")} value={summary.savedHours.value} unit={t("hoursPerMonth")} subtitle={`${t("costEquivalent")}: ${t("yen")}${summary.savedHours.costEquivalent.toLocaleString()}`} />
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>{t("retentionTrend")}</Typography>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={retentionTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis domain={[75, 100]} />
                <Tooltip />
                <Line type="monotone" dataKey="value" stroke="#06C755" strokeWidth={3} dot={{ fill: "#06C755" }} />
              </LineChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
        <Grid item xs={12} md={6}>
          <Paper sx={{ p: 3, borderRadius: 2 }}>
            <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>{t("memberFlowTrend")}</Typography>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={memberFlow}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="newMembers" name={t("newMembersLabel")} fill="#06C755" />
                <Bar dataKey="churned" name={t("churnedLabel")} fill="#F44336" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      <Paper sx={{ p: 3, borderRadius: 2 }}>
        <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>{t("trainerPerformance")}</Typography>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell sx={{ fontWeight: 700 }}>{t("trainerName")}</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>{t("memberCount")}</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>{t("avgResponseTime")}</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>{t("aiUtilization")}</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>{t("retentionRate")}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {trainers.map((tr) => (
              <TableRow key={tr.name}>
                <TableCell>{tr.name}</TableCell>
                <TableCell>{tr.memberCount}</TableCell>
                <TableCell>{tr.avgResponseTime}</TableCell>
                <TableCell>{tr.aiUtilization}%</TableCell>
                <TableCell>{tr.retention}%</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Paper>
    </OwnerLayout>
  );
}
