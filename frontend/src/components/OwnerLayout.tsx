import { ReactNode } from "react";
import { useRouter } from "next/router";
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItemButton,
  ListItemIcon, ListItemText, Divider,
} from "@mui/material";
import { Dashboard, People, Payment, Settings, ArrowBack } from "@mui/icons-material";
import LanguageToggle from "./LanguageToggle";
import { useLanguage } from "@/contexts/LanguageContext";

const DRAWER_WIDTH = 260;

export default function OwnerLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { t } = useLanguage();

  const navItems = [
    { label: t("kpiDashboard"), icon: <Dashboard />, path: "/owner" },
    { label: t("trainerManagement"), icon: <People />, path: "/owner/trainers" },
    { label: t("planBilling"), icon: <Payment />, path: "/owner/billing" },
    { label: t("gymSettings"), icon: <Settings />, path: "/owner/settings" },
  ];

  return (
    <Box sx={{ display: "flex" }}>
      <AppBar position="fixed" sx={{ zIndex: 1201, bgcolor: "#fff", color: "#333" }}>
        <Toolbar>
          <Typography variant="h6" sx={{ flexGrow: 1, fontWeight: 700, color: "#06C755" }}>
            FitLife AI - Owner
          </Typography>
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
              sx={{ "&.Mui-selected": { bgcolor: "#E3F2FD", borderRight: "3px solid #2196F3" } }}
            >
              <ListItemIcon sx={{ color: router.pathname === item.path ? "#2196F3" : "inherit" }}>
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
