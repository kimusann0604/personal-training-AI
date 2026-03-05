export interface ChurnAlert {
  memberId: string;
  memberName: string;
  avatar: string;
  riskScore: number;
  riskLevel: "high" | "medium" | "low";
  factors: string[];
  suggestedMessage: string;
}

export const churnAlerts: Record<string, ChurnAlert[]> = {
  ja: [
    {
      memberId: "m1",
      memberName: "田中 美咲",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Misaki",
      riskScore: 72,
      riskLevel: "high",
      factors: [
        "直近2週間のログイン頻度が50%低下",
        "食事報告が週3回→週1回に減少",
        "「モチベーション下がる」とメッセージ",
      ],
      suggestedMessage:
        "美咲さん、最近頑張りすぎてませんか？😊 停滞期は成功の前兆です！来週のセッションで新しいメニューを試しましょう。ここからが本番ですよ💪✨",
    },
    {
      memberId: "m3",
      memberName: "佐藤 由美",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Yumi",
      riskScore: 45,
      riskLevel: "medium",
      factors: ["予約キャンセルが2回連続", "次回予約が未設定"],
      suggestedMessage:
        "由美さん、お体の調子はいかがですか？🙏 ストレッチの効果が出始める時期なので、ぜひ次回の予約を入れましょう！ご都合の良い日を教えてください😊",
    },
  ],
  en: [
    {
      memberId: "m1",
      memberName: "Misaki Tanaka",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Misaki",
      riskScore: 72,
      riskLevel: "high",
      factors: [
        "Login frequency dropped 50% in last 2 weeks",
        "Meal reports decreased from 3x/week to 1x/week",
        "Mentioned 'losing motivation' in messages",
      ],
      suggestedMessage:
        "Hi Misaki, have you been pushing too hard? 😊 Plateaus are a sign of progress! Let's try a new menu next session. The best part is just starting 💪✨",
    },
    {
      memberId: "m3",
      memberName: "Yumi Sato",
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Yumi",
      riskScore: 45,
      riskLevel: "medium",
      factors: [
        "2 consecutive appointment cancellations",
        "No next appointment scheduled",
      ],
      suggestedMessage:
        "Hi Yumi, how are you feeling? 🙏 The stretches should be showing results around now, so let's book your next session! What day works for you? 😊",
    },
  ],
};
