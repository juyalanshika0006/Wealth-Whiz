import type { Expense } from "@/lib/mockData";
import type { OnboardingProfile } from "@/lib/onboarding";

interface PersonaInsight {
  title: string;
  description: string;
  icon: string;
}

const STUDENT_TARGET = 1500;
const WORKING_PROFESSIONAL_TARGET = 32646;

const STUDENT_MERCHANTS: Record<string, string[]> = {
  Food: ["College Canteen", "Chai Tapri", "Mess Meal", "Campus Cafe"],
  Travel: ["Metro Card Recharge", "E-Rickshaw Ride", "City Bus Pass"],
  Shopping: ["Campus Bookstore", "Stationery Shop", "Amazon India - Study Kit"],
  Bills: ["Jio Prepaid Recharge", "Airtel Data Top-up"],
  Entertainment: ["PVR Student Ticket", "Hotstar Student Plan", "Cafe Hangout"],
};

const PROFESSIONAL_MERCHANTS: Record<string, string[]> = {
  Food: ["Swiggy Order", "Office Cafeteria", "D-Mart Groceries", "Zomato Dinner"],
  Travel: ["Petrol Pump", "Ola Auto", "Metro Recharge", "Parking Fee"],
  Shopping: ["Amazon India", "Flipkart Purchase", "Pharmacy Essentials", "Weekend Mall"],
  Bills: ["Electricity Bill", "JioFiber Broadband", "Mobile Postpaid", "Gas Cylinder"],
  Entertainment: ["PVR Cinemas", "Dining Out", "Spotify Premium", "OTT Bundle"],
};

const ROLE_DISTRIBUTION: Record<OnboardingProfile["role"], Record<string, number>> = {
  student: {
    Food: 0.35,
    Travel: 0.2,
    Shopping: 0.18,
    Bills: 0.12,
    Entertainment: 0.15,
  },
  working_professional: {
    Food: 0.27,
    Travel: 0.22,
    Shopping: 0.21,
    Bills: 0.18,
    Entertainment: 0.12,
  },
};

function roundToRupee(amount: number): number {
  return Math.max(1, Math.round(amount));
}

function buildCategoryAmounts(role: OnboardingProfile["role"], target: number): Record<string, number> {
  const distribution = ROLE_DISTRIBUTION[role];
  const categoryEntries = Object.entries(distribution);
  const result: Record<string, number> = {};
  let running = 0;

  for (let i = 0; i < categoryEntries.length; i += 1) {
    const [category, weight] = categoryEntries[i];
    if (i === categoryEntries.length - 1) {
      result[category] = Math.max(target - running, 1);
    } else {
      const amount = roundToRupee(target * weight);
      result[category] = amount;
      running += amount;
    }
  }

  return result;
}

function getScaleForDay(date: Date): number {
  const weekday = date.getDay();
  const dayOfMonth = date.getDate();
  let scale = 1;

  if (weekday === 0 || weekday === 6) {
    scale += 0.22;
  }
  if (dayOfMonth <= 7) {
    scale += 0.15;
  }
  if (dayOfMonth >= 24) {
    scale -= 0.1;
  }

  return Math.max(0.75, scale);
}

function getCurrentMonthDates(limit: number): string[] {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const dates: string[] = [];
  for (let d = 1; d <= today; d += 1) {
    dates.push(new Date(year, month, d).toISOString().slice(0, 10));
  }
  return dates.slice(Math.max(0, dates.length - limit));
}

function allocateAmountsWithSeasonality(total: number, count: number, datePool: string[]): number[] {
  const baseAmount = total / count;
  const weighted = Array.from({ length: count }, (_, index) => {
    const date = new Date(datePool[index % datePool.length]);
    return baseAmount * getScaleForDay(date);
  });

  const weightedSum = weighted.reduce((sum, value) => sum + value, 0) || 1;
  const normalized = weighted.map((value) => Math.max(1, Math.round((value / weightedSum) * total)));
  const diff = total - normalized.reduce((sum, value) => sum + value, 0);
  normalized[normalized.length - 1] = Math.max(1, normalized[normalized.length - 1] + diff);
  return normalized;
}

export function buildPersonaExpenses(profile: OnboardingProfile): Expense[] {
  const target = profile.role === "student" ? STUDENT_TARGET : WORKING_PROFESSIONAL_TARGET;
  const categoryTotals = buildCategoryAmounts(profile.role, target);
  const merchantsByCategory = profile.role === "student" ? STUDENT_MERCHANTS : PROFESSIONAL_MERCHANTS;
  const datePool = getCurrentMonthDates(profile.role === "student" ? 12 : 24);

  const expenses: Expense[] = [];
  const fixedBills =
    profile.role === "student"
      ? [{ label: "Jio Prepaid Recharge", amount: 199 }]
      : [
          { label: "Electricity Bill", amount: 2300 },
          { label: "JioFiber Broadband", amount: 999 },
          { label: "Mobile Postpaid", amount: 699 },
        ];

  let idCounter = 0;

  for (const fixed of fixedBills) {
    idCounter += 1;
    expenses.push({
      id: `seed-${profile.role}-fixed-${idCounter}`,
      date: datePool[Math.max(0, datePool.length - 3)],
      description: fixed.label,
      category: "Bills",
      paymentMethod: "UPI",
      amount: fixed.amount,
    });
  }

  const fixedTotal = fixedBills.reduce((sum, bill) => sum + bill.amount, 0);
  const adjustedCategoryTotals = {
    ...categoryTotals,
    Bills: Math.max((categoryTotals.Bills || 0) - fixedTotal, profile.role === "student" ? 40 : 500),
  };

  for (const [category, total] of Object.entries(adjustedCategoryTotals)) {
    const merchants = merchantsByCategory[category] || [`${category} expense`];
    const transactionCount = profile.role === "student" ? Math.max(2, merchants.length) : Math.max(4, merchants.length + 2);
    const pieces = allocateAmountsWithSeasonality(total, transactionCount, datePool);

    for (let i = 0; i < pieces.length; i += 1) {
      idCounter += 1;
      const date = datePool[(i * 2 + idCounter) % datePool.length];
      expenses.push({
        id: `seed-${profile.role}-${idCounter}`,
        date,
        description: merchants[i % merchants.length],
        category,
        paymentMethod: idCounter % 5 === 0 ? "Cash" : "UPI",
        amount: pieces[i],
      });
    }
  }

  const sorted = [...expenses].sort((a, b) => b.date.localeCompare(a.date));
  const currentTotal = sorted.reduce((sum, expense) => sum + expense.amount, 0);
  const correction = target - currentTotal;
  if (correction !== 0 && sorted.length > 0) {
    sorted[0] = { ...sorted[0], amount: Math.max(1, sorted[0].amount + correction) };
  }

  return sorted;
}

export function buildPersonaInsights(profile: OnboardingProfile | null, spentThisMonth: number): PersonaInsight[] {
  if (!profile) {
    return [
      {
        title: "Track to unlock personalized insights",
        description: "Complete onboarding and keep logging expenses to receive role-based guidance.",
        icon: "💡",
      },
    ];
  }

  if (profile.role === "student") {
    const utilization = profile.monthlyPocketMoney > 0 ? (spentThisMonth / profile.monthlyPocketMoney) * 100 : 0;
    return [
      {
        title: "Student pocket money check",
        description: `You have used ${utilization.toFixed(0)}% of your monthly allowance. Keep non-essential orders low mid-month.`,
        icon: "🎓",
      },
      {
        title: "Campus food is top spend",
        description: "Food and snacks are the biggest student expense. Meal planning can protect your end-of-month balance.",
        icon: "🍱",
      },
      {
        title: "Travel stays manageable",
        description: "Metro and shared rides are helping control commute costs compared to frequent cabs.",
        icon: "🚇",
      },
      {
        title: "Small digital payments add up",
        description: "Frequent UPI micro-payments can quietly increase spend. A daily cap helps maintain control.",
        icon: "📱",
      },
    ];
  }

  return [
    {
      title: "Working professional spend profile",
      description: "Your expenses reflect a typical Indian urban routine with food, commute, and utility payments driving costs.",
      icon: "💼",
    },
    {
      title: "Bills and essentials are stable",
      description: "Electricity, broadband, and recurring household costs are predictable, which supports better monthly planning.",
      icon: "🏠",
    },
    {
      title: "Commuting is a major bucket",
      description: "Fuel and office travel represent a large share. Using hybrid commute days can reduce monthly outflow.",
      icon: "🚗",
    },
    {
      title: "Lifestyle spend is controllable",
      description: "Weekend dining and shopping create most variability. A fixed leisure budget prevents overspending.",
      icon: "📊",
    },
  ];
}

