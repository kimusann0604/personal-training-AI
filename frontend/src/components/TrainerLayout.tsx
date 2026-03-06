import { ReactNode, useEffect, useState } from "react";
import { useRouter } from "next/router";
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItemButton,
  ListItemIcon, ListItemText, Divider, Switch, FormControlLabel, Tooltip,
} from "@mui/material";
import {
  ChatBubbleOutline, Restaurant, Warning, Settings, ArrowBack,
  CalendarMonth, AccessTime,
} from "@mui/icons-material";
import LanguageToggle from "./LanguageToggle";
import { useLanguage } from "@/contexts/LanguageContext";

const DRAWER_WIDTH = 260;
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function TrainerLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { t } = useLanguage();
  const [aiMode, setAiMode] = useState<"semi_auto" | "full_auto">("semi_auto");
  const [fullAutoAllowed, setFullAutoAllowed] = useState(true);

  useEffect(() => {
    fetch(`${API}/api/trainer/1/settings`)
      .then((r) => r.json())
      .then((d) => setAiMode(d.ai_mode))
      .catch(() => {});
    fetch(`${API}/api/gym/1/settings`)
      .then((r) => r.json())
      .then((d) => setFullAutoAllowed(d.full_auto_allowed))
      .catch(() => {});
  }, []);

  const toggleMode = () => {
    const next = aiMode === "semi_auto" ? "full_auto" : "semi_auto";
    setAiMode(next);
    fetch(`${API}/api/trainer/1/settings`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ai_mode: next }),
    }).catch(() => {});
  };

  const navItems = [
    { label: t("chatList"), icon: <ChatBubbleOutline />, path: "/trainer" },
    { label: t("reservationManagement"), icon: <CalendarMonth />, path: "/trainer/reservations" },
    { label: t("mealAnalysis"), icon: <Restaurant />, path: "/trainer/meal-analysis" },
    { label: t("churnAlerts"), icon: <Warning />, path: "/trainer/alerts" },
    { label: t("scheduleSettings"), icon: <AccessTime />, path: "/trainer/schedule" },
    { label: t("aiSettings"), icon: <Settings />, path: "/trainer/settings" },
  ];

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar position="fixed" sx={{ zIndex: 1201, bgcolor: "#fff", color: "#333" }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, color: "#06C755" }}>
            FitLife AI
          </Typography>
          <Tooltip title={!fullAutoAllowed ? t("fullAutoRestricted") : ""}>
            <FormControlLabel
              control={
                <Switch
                  checked={aiMode === "full_auto"}
                  onChange={toggleMode}
                  disabled={!fullAutoAllowed}
                  color="primary"
                />
              }
              label={
                <Typography variant="body2">
                  {aiMode === "semi_auto" ? t("semiAuto") : t("fullAuto")}
                </Typography>
              }
              sx={{ mr: 2 }}
            />
          </Tooltip>
          <LanguageToggle />
        </Toolbar>
      </AppBar>

      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          "& .MuiDrawer-paper": { width: DRAWER_WIDTH, boxSizing: "border-box", mt: "64px" },
        }}
      >
        <List>
          {navItems.map((item) => (
            <ListItemButton
              key={item.path}
              selected={router.pathname === item.path}
              onClick={() => router.push(item.path)}
              sx={{ "&.Mui-selected": { bgcolor: "#E8F5E9", borderRight: "3px solid #06C755" } }}
            >
              <ListItemIcon sx={{ color: router.pathname === item.path ? "#06C755" : "inherit" }}>
                {item.icon}
              </ListItemIcon>
              <ListItemText primary={item.label} />
            </ListItemButton>
          ))}
        </List>
        <Divider />
        <List>
          <ListItemButton onClick={() => router.push("/")}>
            <ListItemIcon><ArrowBack /></ListItemIcon>
            <ListItemText primary={t("backToRoles")} />
          </ListItemButton>
        </List>
      </Drawer>

      <Box component="main" sx={{ flexGrow: 1, p: 3, mt: "64px", ml: `${DRAWER_WIDTH}px`, bgcolor: "#fafafa", minHeight: "calc(100vh - 64px)" }}>
        {children}
      </Box>
    </Box>
  );
}
