import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/router";
import { Box, Typography, Avatar, IconButton } from "@mui/material";
import { ArrowBack } from "@mui/icons-material";
import TrainerLayout from "@/components/TrainerLayout";
import ChatBubble from "@/components/ChatBubble";
import AIDraftBanner from "@/components/AIDraftBanner";
import MealAnalysisCard from "@/components/MealAnalysisCard";
import { useLanguage } from "@/contexts/LanguageContext";
import { members } from "@/data/members";
import { conversations, pendingDrafts, Message } from "@/data/conversations";
import { mealAnalysis } from "@/data/mealAnalysis";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function ChatDetail() {
  const router = useRouter();
  const { memberId } = router.query;
  const { lang } = useLanguage();
  const chatEndRef = useRef<HTMLDivElement>(null);

  const [msgs, setMsgs] = useState<Message[]>([]);
  const [draft, setDraft] = useState<string | null>(null);
  const [aiMode, setAiMode] = useState<string>("semi_auto");

  const memberList = members[lang] || members.ja;
  const isMockMember = typeof memberId === "string" && memberId.startsWith("m");
  const [apiMember, setApiMember] = useState<{ name: string; avatar: string; goal: string } | null>(null);
  const member = isMockMember
    ? memberList.find((m) => m.id === memberId)
    : apiMember
      ? { id: memberId as string, name: apiMember.name, avatar: apiMember.avatar, goal: apiMember.goal, age: 0, targetCalories: 0, targetP: 0, targetF: 0, targetC: 0, startDate: "", currentWeight: 0, targetWeight: 0, churnRisk: 0, lastActive: "", unread: 0 }
      : null;

  useEffect(() => {
    if (!memberId) return;

    if (isMockMember) {
      const convs = (conversations[lang] || conversations.ja)[memberId as string] || [];
      setMsgs([...convs]);
      const d = (pendingDrafts[lang] || pendingDrafts.ja)[memberId as string];
      setDraft(d?.text || null);
    } else {
      fetch(`${API}/api/chats/${memberId}`)
        .then((r) => r.json())
        .then((data) => {
          setApiMember({
            name: data.member.name,
            avatar: data.member.avatar_url || "",
            goal: data.member.goal_type || "",
          });
          const mapped: Message[] = data.messages.map((m: any) => ({
            id: m.id,
            sender: m.sender,
            type: m.message_type,
            text: m.content,
            time: new Date(m.timestamp).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" }),
            aiGenerated: false,
          }));
          setMsgs(mapped);
          setDraft(null);
        })
        .catch(() => {});
    }
  }, [memberId, lang]);

  useEffect(() => {
    fetch(`${API}/api/trainer/1/settings`)
      .then((r) => r.json())
      .then((d) => setAiMode(d.ai_mode))
      .catch(() => {});
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [msgs]);

  const handleApprove = (text: string) => {
    const newMsg: Message = {
      id: msgs.length + 100,
      sender: "trainer",
      type: "text",
      text,
      time: new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" }),
      aiGenerated: true,
    };
    setMsgs((prev) => [...prev, newMsg]);
    setDraft(null);

    if (!isMockMember && memberId) {
      fetch(`${API}/api/chats/${memberId}/send`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: text, message_type: "text" }),
      }).catch(() => {});
    }
  };

  const handleDiscard = () => setDraft(null);

  if (!member) return <TrainerLayout><Typography>Loading...</Typography></TrainerLayout>;

  const meals = (mealAnalysis[lang] || mealAnalysis.ja)[memberId as string] || [];
  const isFullAuto = aiMode === "full_auto";

  return (
    <TrainerLayout>
      <Box sx={{ display: "flex", flexDirection: "column", height: "calc(100vh - 64px - 48px)" }}>
        {/* Header */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 2, p: 2, bgcolor: "#fff", borderBottom: "1px solid #e0e0e0" }}>
          <IconButton onClick={() => router.push("/trainer")}>
            <ArrowBack />
          </IconButton>
          <Avatar src={member.avatar} />
          <Box>
            <Typography fontWeight={700}>{member.name}</Typography>
            <Typography variant="caption" color="text.secondary">{member.goal}</Typography>
          </Box>
        </Box>

        {/* Messages */}
        <Box sx={{ flex: 1, overflow: "auto", py: 2, bgcolor: "#f0f0f0" }}>
          {msgs.map((msg, idx) => (
            <Box key={msg.id}>
              <ChatBubble message={msg} isFullAuto={isFullAuto} />
              {/* Show meal analysis card after image messages */}
              {msg.type === "image" && msg.sender === "member" && meals.length > 0 && (
                <Box sx={{ px: 2, mb: 2, maxWidth: "70%" }}>
                  <MealAnalysisCard
                    meal={meals[0]}
                    targetP={member.targetP}
                    targetF={member.targetF}
                    targetC={member.targetC}
                    targetCalories={member.targetCalories}
                  />
                </Box>
              )}
            </Box>
          ))}
          <div ref={chatEndRef} />
        </Box>

        {/* AI Draft Banner (semi-auto only) */}
        {!isFullAuto && draft && (
          <AIDraftBanner
            draftText={draft}
            onApprove={handleApprove}
            onDiscard={handleDiscard}
          />
        )}
      </Box>
    </TrainerLayout>
  );
}
