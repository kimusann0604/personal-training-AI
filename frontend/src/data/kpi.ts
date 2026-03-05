export const kpiData = {
  summary: {
    retentionRate: { value: 87, change: 2.3 },
    monthlyChurn: { value: 2, change: -1 },
    newMembers: { value: 5, change: 2 },
    aiUtilization: { value: 73, change: 5 },
    savedHours: { value: 40, costEquivalent: 160000 },
  },
  retentionTrend: [
    { month: "Oct", value: 82 },
    { month: "Nov", value: 83 },
    { month: "Dec", value: 84 },
    { month: "Jan", value: 85 },
    { month: "Feb", value: 85 },
    { month: "Mar", value: 87 },
  ],
  memberFlow: [
    { month: "Oct", newMembers: 3, churned: 4 },
    { month: "Nov", newMembers: 4, churned: 3 },
    { month: "Dec", newMembers: 2, churned: 2 },
    { month: "Jan", newMembers: 6, churned: 3 },
    { month: "Feb", newMembers: 4, churned: 3 },
    { month: "Mar", newMembers: 5, churned: 2 },
  ],
  trainerPerformance: {
    ja: [
      { name: "山田 健太", memberCount: 8, avgResponseTime: "3分", aiUtilization: 85, retention: 92 },
      { name: "伊藤 さくら", memberCount: 6, avgResponseTime: "5分", aiUtilization: 68, retention: 83 },
      { name: "渡辺 翔", memberCount: 5, avgResponseTime: "8分", aiUtilization: 55, retention: 80 },
    ],
    en: [
      { name: "Kenta Yamada", memberCount: 8, avgResponseTime: "3 min", aiUtilization: 85, retention: 92 },
      { name: "Sakura Ito", memberCount: 6, avgResponseTime: "5 min", aiUtilization: 68, retention: 83 },
      { name: "Sho Watanabe", memberCount: 5, avgResponseTime: "8 min", aiUtilization: 55, retention: 80 },
    ],
  },
};
