import { useRouter } from "next/router";
import { Box, Card, CardActionArea, CardContent, Typography, Container } from "@mui/material";
import { Business, FitnessCenter } from "@mui/icons-material";
import LanguageToggle from "@/components/LanguageToggle";
import { useLanguage } from "@/contexts/LanguageContext";

export default function RoleSelection() {
  const router = useRouter();
  const { t } = useLanguage();

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#fafafa", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
      <Box sx={{ position: "absolute", top: 16, right: 24 }}>
        <LanguageToggle />
      </Box>

      <Box sx={{ mb: 4, textAlign: "center" }}>
        <Typography variant="h3" fontWeight={800} sx={{ color: "#06C755", mb: 1 }}>
          FitLife AI
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {t("roleSelection")}
        </Typography>
      </Box>

      <Container maxWidth="sm">
        <Box sx={{ display: "flex", gap: 3, justifyContent: "center" }}>
          <Card sx={{ flex: 1, borderRadius: 3, "&:hover": { boxShadow: 6 }, transition: "box-shadow 0.2s" }}>
            <CardActionArea onClick={() => router.push("/owner")} sx={{ p: 3, textAlign: "center" }}>
              <CardContent>
                <Business sx={{ fontSize: 60, color: "#2196F3", mb: 2 }} />
                <Typography variant="h6" fontWeight={700}>{t("gymOwner")}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {t("gymOwnerDesc")}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>

          <Card sx={{ flex: 1, borderRadius: 3, "&:hover": { boxShadow: 6 }, transition: "box-shadow 0.2s" }}>
            <CardActionArea onClick={() => router.push("/trainer")} sx={{ p: 3, textAlign: "center" }}>
              <CardContent>
                <FitnessCenter sx={{ fontSize: 60, color: "#06C755", mb: 2 }} />
                <Typography variant="h6" fontWeight={700}>{t("trainer")}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {t("trainerDesc")}
                </Typography>
              </CardContent>
            </CardActionArea>
          </Card>
        </Box>
      </Container>
    </Box>
  );
}
