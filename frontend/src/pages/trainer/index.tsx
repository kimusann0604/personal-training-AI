import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import { List, ListItemButton, ListItemAvatar, Avatar, ListItemText, Badge, Box, Typography, Paper } from "@mui/material";
import { Circle } from "@mui/icons-material";
import TrainerLayout from "@/components/TrainerLayout";
import { useLanguage } from "@/contexts/LanguageContext";
import { members, Member } from "@/data/members";
import { conversations } from "@/data/conversations";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function ChatList() {
  const router = useRouter();
  const { lang } = useLanguage();
  const mockMembers = members[lang] || members.ja;
  const [apiMembers, setApiMembers] = useState<Member[]>([]);

  useEffect(() => {
    fetch(`${API}/api/trainer/1/members`)
      .then((r) => r.json())
      .then((data: any[]) => {
        const mapped: Member[] = data.map((m) => ({
          id: String(m.id),
          name: m.name,
          avatar: m.avatar_url || "",
          goal: m.goal_type || "",
          age: 0,
          targetCalories: 0,
          targetP: 0,
          targetF: 0,
          targetC: 0,
          startDate: "",
          currentWeight: 0,
          targetWeight: 0,
          churnRisk: 0,
          lastActive: m.last_message_at || "",
          unread: 0,
          _lastMessage: m.last_message,
          _lastMessageAt: m.last_message_at,
        }));
        setApiMembers(mapped);
      })
      .catch(() => {});
  }, []);

  const memberList = [...apiMembers, ...mockMembers];

  return (
    <TrainerLayout>
      <Paper sx={{ borderRadius: 2 }}>
        <List disablePadding>
          {memberList.map((m, idx) => {
            const isApiMember = !m.id.startsWith("m");
            const msgs = isApiMember ? [] : ((conversations[lang] || conversations.ja)[m.id] || []);
            const lastMsg = msgs[msgs.length - 1];
            const riskColor = m.churnRisk >= 60 ? "#F44336" : m.churnRisk >= 30 ? "#FF9800" : undefined;

            const lastMsgText = isApiMember
              ? (m as any)._lastMessage || ""
              : (lastMsg?.text || (lastMsg?.imageUrl ? "📷" : ""));
            const lastMsgTime = isApiMember
              ? ((m as any)._lastMessageAt ? new Date((m as any)._lastMessageAt).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" }) : "")
              : (lastMsg?.time || "");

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
                      {m.goal && (
                        <Typography variant="caption" sx={{ bgcolor: "#E8F5E9", px: 1, borderRadius: 1, color: "#2E7D32" }}>
                          {m.goal}
                        </Typography>
                      )}
                      {riskColor && <Circle sx={{ fontSize: 10, color: riskColor }} />}
                    </Box>
                  }
                  secondary={
                    <Typography variant="body2" color="text.secondary" noWrap>
                      {lastMsgText}
                    </Typography>
                  }
                />
                <Typography variant="caption" color="text.secondary">
                  {lastMsgTime}
                </Typography>
              </ListItemButton>
            );
          })}
        </List>
      </Paper>
    </TrainerLayout>
  );
}
