import { Box, Typography, Chip } from "@mui/material";
import { SmartToy } from "@mui/icons-material";
import { Message } from "@/data/conversations";
import { useLanguage } from "@/contexts/LanguageContext";

interface Props {
  message: Message;
  isFullAuto: boolean;
}

export default function ChatBubble({ message, isFullAuto }: Props) {
  const { t } = useLanguage();
  const isMember = message.sender === "member";

  return (
    <Box
      sx={{
        display: "flex",
        justifyContent: isMember ? "flex-start" : "flex-end",
        mb: 1.5,
        px: 2,
      }}
    >
      <Box sx={{ maxWidth: "70%" }}>
        {message.type === "image" && message.imageUrl ? (
          <Box
            sx={{
              bgcolor: isMember ? "#E5E5EA" : "#06C755",
              borderRadius: 2,
              overflow: "hidden",
              p: 0.5,
            }}
          >
            <img
              src={message.imageUrl}
              alt="meal"
              style={{ maxWidth: 240, width: "100%", borderRadius: 8, display: "block" }}
            />
          </Box>
        ) : (
          <Box
            sx={{
              bgcolor: isMember ? "#E5E5EA" : "#06C755",
              color: isMember ? "#333" : "#fff",
              borderRadius: isMember ? "18px 18px 18px 4px" : "18px 18px 4px 18px",
              px: 2,
              py: 1,
              position: "relative",
            }}
          >
            <Typography variant="body2" sx={{ whiteSpace: "pre-wrap", lineHeight: 1.6 }}>
              {message.text}
            </Typography>
          </Box>
        )}
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.3, justifyContent: isMember ? "flex-start" : "flex-end" }}>
          <Typography variant="caption" color="text.secondary">
            {message.time}
          </Typography>
          {message.aiGenerated && isFullAuto && (
            <Chip
              icon={<SmartToy sx={{ fontSize: 14 }} />}
              label={t("aiAutoSent")}
              size="small"
              sx={{ height: 20, fontSize: 10, bgcolor: "#FFF9C4" }}
            />
          )}
        </Box>
      </Box>
    </Box>
  );
}
