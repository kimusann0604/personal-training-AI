import { Card, CardContent, Typography, Box } from "@mui/material";
import { TrendingUp, TrendingDown } from "@mui/icons-material";

interface Props {
  title: string;
  value: number | string;
  unit: string;
  change?: number;
  changeUnit?: string;
  subtitle?: string;
}

export default function KPICard({ title, value, unit, change, changeUnit, subtitle }: Props) {
  const isPositive = change !== undefined && change >= 0;

  return (
    <Card sx={{ borderRadius: 2, height: "100%" }}>
      <CardContent>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          {title}
        </Typography>
        <Box sx={{ display: "flex", alignItems: "baseline", gap: 0.5 }}>
          <Typography variant="h4" fontWeight={700}>
            {value}
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {unit}
          </Typography>
        </Box>
        {change !== undefined && (
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 1 }}>
            {isPositive ? (
              <TrendingUp sx={{ fontSize: 16, color: "#4CAF50" }} />
            ) : (
              <TrendingDown sx={{ fontSize: 16, color: "#F44336" }} />
            )}
            <Typography variant="caption" sx={{ color: isPositive ? "#4CAF50" : "#F44336" }}>
              {change > 0 ? "+" : ""}{change}{changeUnit || ""}
            </Typography>
          </Box>
        )}
        {subtitle && (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: "block" }}>
            {subtitle}
          </Typography>
        )}
      </CardContent>
    </Card>
  );
}
