import { Button, ButtonGroup } from "@mui/material";
import { useLanguage } from "@/contexts/LanguageContext";

export default function LanguageToggle() {
  const { lang, setLang } = useLanguage();
  return (
    <ButtonGroup size="small" variant="outlined">
      <Button
        onClick={() => setLang("ja")}
        variant={lang === "ja" ? "contained" : "outlined"}
        sx={{
          color: lang === "ja" ? "#fff" : "#666",
          borderColor: "#ccc",
          bgcolor: lang === "ja" ? "#06C755" : "transparent",
          "&:hover": { bgcolor: lang === "ja" ? "#05a648" : "#f5f5f5" },
          minWidth: 40,
          fontSize: 12,
        }}
      >
        JP
      </Button>
      <Button
        onClick={() => setLang("en")}
        variant={lang === "en" ? "contained" : "outlined"}
        sx={{
          color: lang === "en" ? "#fff" : "#666",
          borderColor: "#ccc",
          bgcolor: lang === "en" ? "#06C755" : "transparent",
          "&:hover": { bgcolor: lang === "en" ? "#05a648" : "#f5f5f5" },
          minWidth: 40,
          fontSize: 12,
        }}
      >
        EN
      </Button>
    </ButtonGroup>
  );
}
