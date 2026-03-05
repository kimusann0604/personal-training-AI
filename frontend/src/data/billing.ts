export const billingData: Record<string, {
  currentPlan: string;
  monthlyPrice: string;
  plans: { name: string; price: string; members: string; trainers: string; aiAnalysis: boolean; fullAuto: boolean }[];
  invoices: { date: string; amount: string; status: string }[];
}> = {
  ja: {
    currentPlan: "Pro",
    monthlyPrice: "¥29,800",
    plans: [
      { name: "Free", price: "無料", members: "10名まで", trainers: "1名", aiAnalysis: false, fullAuto: false },
      { name: "Basic", price: "¥9,800/月", members: "50名まで", trainers: "3名", aiAnalysis: true, fullAuto: false },
      { name: "Pro", price: "¥29,800/月", members: "無制限", trainers: "無制限", aiAnalysis: true, fullAuto: true },
    ],
    invoices: [
      { date: "2025/03/01", amount: "¥29,800", status: "支払済" },
      { date: "2025/02/01", amount: "¥29,800", status: "支払済" },
      { date: "2025/01/01", amount: "¥29,800", status: "支払済" },
    ],
  },
  en: {
    currentPlan: "Pro",
    monthlyPrice: "$298",
    plans: [
      { name: "Free", price: "Free", members: "Up to 10", trainers: "1", aiAnalysis: false, fullAuto: false },
      { name: "Basic", price: "$98/mo", members: "Up to 50", trainers: "3", aiAnalysis: true, fullAuto: false },
      { name: "Pro", price: "$298/mo", members: "Unlimited", trainers: "Unlimited", aiAnalysis: true, fullAuto: true },
    ],
    invoices: [
      { date: "2025/03/01", amount: "$298", status: "Paid" },
      { date: "2025/02/01", amount: "$298", status: "Paid" },
      { date: "2025/01/01", amount: "$298", status: "Paid" },
    ],
  },
};
