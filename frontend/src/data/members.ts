export interface Member {
  id: string;
  name: string;
  age: number;
  avatar: string;
  goal: string;
  targetCalories: number;
  targetP: number;
  targetF: number;
  targetC: number;
  startDate: string;
  currentWeight: number;
  targetWeight: number;
  churnRisk: number;
  lastActive: string;
  unread: number;
}

export const members: Record<string, Member[]> = {
  ja: [
    {
      id: "m1",
      name: "田中 美咲",
      age: 28,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Misaki",
      goal: "ダイエット",
      targetCalories: 1400,
      targetP: 100,
      targetF: 40,
      targetC: 160,
      startDate: "2025-01-15",
      currentWeight: 58,
      targetWeight: 53,
      churnRisk: 72,
      lastActive: "2025-03-04 14:30",
      unread: 2,
    },
    {
      id: "m2",
      name: "鈴木 大輝",
      age: 32,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Daiki",
      goal: "ボディメイク",
      targetCalories: 2200,
      targetP: 165,
      targetF: 60,
      targetC: 250,
      startDate: "2024-11-01",
      currentWeight: 75,
      targetWeight: 78,
      churnRisk: 15,
      lastActive: "2025-03-05 09:15",
      unread: 1,
    },
    {
      id: "m3",
      name: "佐藤 由美",
      age: 45,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Yumi",
      goal: "姿勢改善",
      targetCalories: 1600,
      targetP: 80,
      targetF: 50,
      targetC: 200,
      startDate: "2025-02-01",
      currentWeight: 62,
      targetWeight: 60,
      churnRisk: 45,
      lastActive: "2025-03-03 18:45",
      unread: 0,
    },
  ],
  en: [
    {
      id: "m1",
      name: "Misaki Tanaka",
      age: 28,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Misaki",
      goal: "Weight Loss",
      targetCalories: 1400,
      targetP: 100,
      targetF: 40,
      targetC: 160,
      startDate: "2025-01-15",
      currentWeight: 58,
      targetWeight: 53,
      churnRisk: 72,
      lastActive: "2025-03-04 14:30",
      unread: 2,
    },
    {
      id: "m2",
      name: "Daiki Suzuki",
      age: 32,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Daiki",
      goal: "Body Building",
      targetCalories: 2200,
      targetP: 165,
      targetF: 60,
      targetC: 250,
      startDate: "2024-11-01",
      currentWeight: 75,
      targetWeight: 78,
      churnRisk: 15,
      lastActive: "2025-03-05 09:15",
      unread: 1,
    },
    {
      id: "m3",
      name: "Yumi Sato",
      age: 45,
      avatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=Yumi",
      goal: "Posture Correction",
      targetCalories: 1600,
      targetP: 80,
      targetF: 50,
      targetC: 200,
      startDate: "2025-02-01",
      currentWeight: 62,
      targetWeight: 60,
      churnRisk: 45,
      lastActive: "2025-03-03 18:45",
      unread: 0,
    },
  ],
};
