export interface Message {
  id: number;
  sender: "member" | "trainer";
  type: "text" | "image";
  text?: string;
  imageUrl?: string;
  time: string;
  aiGenerated?: boolean;
}

export const conversations: Record<string, Record<string, Message[]>> = {
  ja: {
    m1: [
      { id: 1, sender: "member", type: "text", text: "おはようございます！今日のお昼ご飯です🍱", time: "12:30" },
      { id: 2, sender: "member", type: "image", imageUrl: "https://placehold.co/400x300/FFF8E1/333?text=Lunch+Photo", time: "12:30" },
      { id: 3, sender: "trainer", type: "text", text: "美咲さん、お疲れ様です✨ お昼ご飯の報告ありがとう！バランス良さそうですね💪 タンパク質がしっかり摂れてて素晴らしい！ただ、炭水化物がちょっと多めかも🤔 夜はお米の量を気持ち減らしてみましょう！", time: "12:35", aiGenerated: true },
      { id: 4, sender: "member", type: "text", text: "わかりました！夜気をつけます😊", time: "12:40" },
      { id: 5, sender: "member", type: "text", text: "最近体重が落ちなくなってきました...停滞期ですかね？😢", time: "18:00" },
      { id: 6, sender: "member", type: "text", text: "モチベーション下がっちゃいます...", time: "18:01" },
    ],
    m2: [
      { id: 1, sender: "member", type: "text", text: "今日のトレーニング後のプロテイン飯です💪", time: "19:00" },
      { id: 2, sender: "member", type: "image", imageUrl: "https://placehold.co/400x300/E8F5E9/333?text=Protein+Meal", time: "19:00" },
      { id: 3, sender: "trainer", type: "text", text: "大輝さん、ナイスメニュー！🔥 トレ後30分以内のタンパク質補給、完璧です！PFCバランスも目標通り。この調子で筋量アップ間違いなし💪", time: "19:05", aiGenerated: true },
      { id: 4, sender: "member", type: "text", text: "来週の木曜日、仕事が入って予約変更したいんですが", time: "20:30" },
    ],
    m3: [
      { id: 1, sender: "member", type: "text", text: "教えていただいたストレッチ、毎日続けてます！でも腰がまだ痛くて...", time: "10:00" },
      { id: 2, sender: "trainer", type: "text", text: "由美さん、毎日続けてくださってるの素晴らしいです！🙏 腰痛は2〜3週間で徐々に和らいでいきますので安心してください。無理はせず、痛みが強い時は休んでOKですよ！次回セッションで新しいストレッチも追加しますね😊", time: "10:15", aiGenerated: true },
      { id: 3, sender: "member", type: "text", text: "ありがとうございます！安心しました😊", time: "10:20" },
      { id: 4, sender: "member", type: "text", text: "今日の朝ごはんです", time: "08:30" },
      { id: 5, sender: "member", type: "image", imageUrl: "https://placehold.co/400x300/FFF3E0/333?text=Breakfast+Photo", time: "08:30" },
    ],
  },
  en: {
    m1: [
      { id: 1, sender: "member", type: "text", text: "Good morning! Here's my lunch today 🍱", time: "12:30" },
      { id: 2, sender: "member", type: "image", imageUrl: "https://placehold.co/400x300/FFF8E1/333?text=Lunch+Photo", time: "12:30" },
      { id: 3, sender: "trainer", type: "text", text: "Hi Misaki! Thanks for sharing your lunch ✨ Looks well-balanced! 💪 Great protein intake! Though carbs seem a bit high 🤔 Try reducing rice portion at dinner!", time: "12:35", aiGenerated: true },
      { id: 4, sender: "member", type: "text", text: "Got it! I'll be careful at dinner 😊", time: "12:40" },
      { id: 5, sender: "member", type: "text", text: "My weight hasn't been dropping lately... Is this a plateau? 😢", time: "18:00" },
      { id: 6, sender: "member", type: "text", text: "I'm losing motivation...", time: "18:01" },
    ],
    m2: [
      { id: 1, sender: "member", type: "text", text: "Post-workout protein meal 💪", time: "19:00" },
      { id: 2, sender: "member", type: "image", imageUrl: "https://placehold.co/400x300/E8F5E9/333?text=Protein+Meal", time: "19:00" },
      { id: 3, sender: "trainer", type: "text", text: "Daiki, great meal choice! 🔥 Protein within 30 min of training - perfect! PFC balance is right on target. Keep this up and muscle gains are guaranteed 💪", time: "19:05", aiGenerated: true },
      { id: 4, sender: "member", type: "text", text: "I need to reschedule next Thursday's appointment, something came up at work", time: "20:30" },
    ],
    m3: [
      { id: 1, sender: "member", type: "text", text: "I've been doing the stretches every day! But my lower back still hurts...", time: "10:00" },
      { id: 2, sender: "trainer", type: "text", text: "Yumi, amazing dedication doing it every day! 🙏 Back pain usually eases over 2-3 weeks, so don't worry. Rest when the pain is strong - that's totally OK! I'll add new stretches in our next session 😊", time: "10:15", aiGenerated: true },
      { id: 3, sender: "member", type: "text", text: "Thank you! That's reassuring 😊", time: "10:20" },
      { id: 4, sender: "member", type: "text", text: "Here's my breakfast today", time: "08:30" },
      { id: 5, sender: "member", type: "image", imageUrl: "https://placehold.co/400x300/FFF3E0/333?text=Breakfast+Photo", time: "08:30" },
    ],
  },
};

export interface PendingDraft {
  text: string;
  category: string;
}

export const pendingDrafts: Record<string, Record<string, PendingDraft>> = {
  ja: {
    m1: {
      text: "停滞期は順調な証拠ですよ！💪✨ 体が新しい体重に慣れようとしている段階です。ここを乗り越えれば一気に落ちます！今週は有酸素を10分増やしてみましょう🏃‍♀️ 美咲さんならきっとできます！",
      category: "motivation",
    },
    m2: {
      text: "了解です！来週木曜の19:00を変更ですね📅 同じ週の金曜19:00か、土曜の10:00が空いてますが、どちらがいいですか？",
      category: "reservation",
    },
    m3: {
      text: "朝からしっかり食べてて偉い！🌟 カルシウムが少し不足気味なので、今日のおやつにヨーグルトはいかがですか？骨密度アップにも姿勢改善にも効果的です💪",
      category: "meal",
    },
  },
  en: {
    m1: {
      text: "A plateau is actually a sign of progress! 💪✨ Your body is adjusting to its new weight. Once you push through, the weight will drop again! Try adding 10 minutes of cardio this week 🏃‍♀️ You've got this, Misaki!",
      category: "motivation",
    },
    m2: {
      text: "Got it! Rescheduling your Thursday 7PM session 📅 We have Friday 7PM or Saturday 10AM available - which works better for you?",
      category: "reservation",
    },
    m3: {
      text: "Great job eating a proper breakfast! 🌟 Your calcium intake is a bit low - how about yogurt for a snack today? It helps with bone density and posture improvement too 💪",
      category: "meal",
    },
  },
};
