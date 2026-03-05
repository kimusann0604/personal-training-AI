import { useRouter } from "next/router";
import { List, ListItemButton, ListItemAvatar, Avatar, ListItemText, Badge, Box, Typography, Paper } from "@mui/material";
import { Circle } from "@mui/icons-material";
import TrainerLayout from "@/components/TrainerLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { members } from "@/data/members";
import { conversations } from "@/data/conversations";

export default function ChatList() {
  const router = useRouter();
  const { lang } = useLanguage();
  const memberList = members[lang] || members.ja;

  return (
    <TrainerLayout>
      <Paper sx={{ borderRadius: 2 }}>
        <List disablePadding>
          {memberList.map((m, idx) => {
            const msgs = (conversations[lang] || conversations.ja)[m.id] || [];
            const lastMsg = msgs[msgs.length - 1];
            const riskColor = m.churnRisk >= 60 ? "#F44336" : m.churnRisk >= 30 ? "#FF9800" : undefined;

            return (
              <ListItemButton
                key={m.id}
                onClick={() => router.push(`/trainer/chat/${m.id}`)}
                divider={idx < memberList.length - 1}
                sx={{ py: 2 }}
              >
                <ListItemAvatar>
                  <Badge badgeContent={m.unread || undefined} color="error" overlap="circular">
                    <Avatar src={m.avatar} sx={{ width: 48, height: 48 }} />
                  </Badge>
                </ListItemAvatar>
                <ListItemText
                  primary={
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                      <Typography fontWeight={600}>{m.name}</Typography>
                      <Typography variant="caption" sx={{ bgcolor: "#E8F5E9", px: 1, borderRadius: 1, color: "#2E7D32" }}>
                        {m.goal}
                      </Typography>
                      {riskColor && <Circle sx={{ fontSize: 10, color: riskColor }} />}
                    </Box>
                  }
                  secondary={
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {lastMsg?.text || lastMsg?.imageUrl ? "📷" : ""}
                    </Typography>
                  }
                />
                <Typography variant="caption" color="text.secondary">
                  {lastMsg?.time}
                </Typography>
              </ListItemButton>
            );
          })}
        </List>
      </Paper>
    </TrainerLayout>
  );
}
