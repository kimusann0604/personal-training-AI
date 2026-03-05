export interface MealEntry {
  id: string;
  date: string;
  mealType: string;
  imageUrl: string;
  calories: number;
  protein: number;
  fat: number;
  carbs: number;
  status: "on_track" | "over_carbs" | "over_fat" | "low_protein" | "over_calories";
  advice: string;
}

export const mealAnalysis: Record<string, Record<string, MealEntry[]>> = {
  ja: {
    m1: [
      {
        id: "ma1",
        date: "2025-03-04",
        mealType: "昼食",
        imageUrl: "https://placehold.co/400x300/FFF8E1/333?text=Lunch",
        calories: 520,
        protein: 25,
        fat: 15,
        carbs: 72,
        status: "over_carbs",
        advice: "炭水化物が目標より20g多めです。ご飯の量を2/3に減らすとちょうど良いバランスになります。",
      },
      {
        id: "ma2",
        date: "2025-03-03",
        mealType: "夕食",
        imageUrl: "https://placehold.co/400x300/FFECB3/333?text=Dinner",
        calories: 380,
        protein: 35,
        fat: 12,
        carbs: 40,
        status: "on_track",
        advice: "完璧なバランスです！この調子で続けましょう✨",
      },
    ],
    m2: [
      {
        id: "ma3",
        date: "2025-03-05",
        mealType: "トレ後食事",
        imageUrl: "https://placehold.co/400x300/E8F5E9/333?text=Post+Workout",
        calories: 680,
        protein: 55,
        fat: 18,
        carbs: 78,
        status: "on_track",
        advice: "トレーニング後の栄養補給として理想的です💪",
      },
    ],
    m3: [
      {
        id: "ma4",
        date: "2025-03-04",
        mealType: "朝食",
        imageUrl: "https://placehold.co/400x300/FFF3E0/333?text=Breakfast",
        calories: 350,
        protein: 15,
        fat: 12,
        carbs: 48,
        status: "low_protein",
        advice: "タンパク質が不足しています。卵をもう1個追加するか、ヨーグルトを添えましょう。",
      },
    ],
  },
  en: {
    m1: [
      {
        id: "ma1",
        date: "2025-03-04",
        mealType: "Lunch",
        imageUrl: "https://placehold.co/400x300/FFF8E1/333?text=Lunch",
        calories: 520,
        protein: 25,
        fat: 15,
        carbs: 72,
        status: "over_carbs",
        advice: "Carbs are 20g over target. Reducing rice to 2/3 portion would balance things out.",
      },
      {
        id: "ma2",
        date: "2025-03-03",
        mealType: "Dinner",
        imageUrl: "https://placehold.co/400x300/FFECB3/333?text=Dinner",
        calories: 380,
        protein: 35,
        fat: 12,
        carbs: 40,
        status: "on_track",
        advice: "Perfect balance! Keep it up ✨",
      },
    ],
    m2: [
      {
        id: "ma3",
        date: "2025-03-05",
        mealType: "Post-Workout",
        imageUrl: "https://placehold.co/400x300/E8F5E9/333?text=Post+Workout",
        calories: 680,
        protein: 55,
        fat: 18,
        carbs: 78,
        status: "on_track",
        advice: "Ideal post-workout nutrition 💪",
      },
    ],
    m3: [
      {
        id: "ma4",
        date: "2025-03-04",
        mealType: "Breakfast",
        imageUrl: "https://placehold.co/400x300/FFF3E0/333?text=Breakfast",
        calories: 350,
        protein: 15,
        fat: 12,
        carbs: 48,
        status: "low_protein",
        advice: "Protein is low. Add one more egg or include yogurt.",
      },
    ],
  },
};
