import type { Expense } from "@/lib/mockData";
import type { OnboardingProfile } from "@/lib/onboarding";
import { sanitizeExpenses } from "@/lib/expenseValidation";

export interface SmartSuggestion {
  id: string;
  icon: string;
  title: string;
  description: string;
  action: string;
  priority: number;
}

interface GoalContext {
  monthlyBudget: number;
  targetSavingsRate: number;
}

function getGoalContext(profile: OnboardingProfile | null): GoalContext {
  if (!profile) {
    return {
      monthlyBudget: 2500,
      targetSavingsRate: 0.2,
    };
  }

  return {
    monthlyBudget: profile.monthlyBudget,
    targetSavingsRate: profile.role === "student" ? 0.1 : 0.2,
  };
}

export function buildSmartSuggestions(
  allExpenses: Expense[],
  profile: OnboardingProfile | null,
): SmartSuggestion[] {
  const now = new Date();
  const monthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const elapsedDays = Math.max(now.getDate(), 1);
  const remainingDays = Math.max(daysInMonth - elapsedDays, 1);

  const expenses = sanitizeExpenses(allExpenses).filter((entry) => entry.date.startsWith(monthKey));
  const { monthlyBudget, targetSavingsRate } = getGoalContext(profile);

  const totalSpent = expenses.reduce((sum, entry) => sum + entry.amount, 0);
  const dailyAverage = totalSpent / elapsedDays;
  const projectedMonthSpend = dailyAverage * daysInMonth;
  const targetSpend = monthlyBudget * (1 - targetSavingsRate);

  const categoryTotals = expenses.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.category] = (acc[entry.category] || 0) + entry.amount;
    return acc;
  }, {});
  const categoryEntries = Object.entries(categoryTotals).sort((a, b) => b[1] - a[1]);

  const paymentMethodTotals = expenses.reduce<Record<string, number>>((acc, entry) => {
    acc[entry.paymentMethod] = (acc[entry.paymentMethod] || 0) + entry.amount;
    return acc;
  }, {});

  const weekendExpenses = expenses.filter((entry) => {
    const day = new Date(entry.date).getDay();
    return day === 0 || day === 6;
  });
  const weekdayExpenses = expenses.filter((entry) => {
    const day = new Date(entry.date).getDay();
    return day !== 0 && day !== 6;
  });

  const weekendAverage =
    weekendExpenses.length > 0
      ? weekendExpenses.reduce((sum, entry) => sum + entry.amount, 0) / weekendExpenses.length
      : 0;
  const weekdayAverage =
    weekdayExpenses.length > 0
      ? weekdayExpenses.reduce((sum, entry) => sum + entry.amount, 0) / weekdayExpenses.length
      : 0;

  const suggestions: SmartSuggestion[] = [];

  if (projectedMonthSpend > monthlyBudget * 1.05) {
    const budgetLeft = Math.max(monthlyBudget - totalSpent, 0);
    const safeDailyCap = budgetLeft / remainingDays;
    suggestions.push({
      id: "pace-over-budget",
      icon: "🚨",
      title: "Spending pace is above monthly budget",
      description: `At the current daily average, you may end around ₹${projectedMonthSpend.toFixed(
        0,
      )}. Keep daily spending near ₹${safeDailyCap.toFixed(0)} for the rest of the month.`,
      action: "Set daily cap alert",
      priority: 100,
    });
  }

  if (categoryEntries.length > 0 && totalSpent > 0) {
    const [topCategory, topAmount] = categoryEntries[0];
    const topShare = topAmount / totalSpent;
    if (topShare >= 0.35) {
      suggestions.push({
        id: "top-category-concentration",
        icon: "📊",
        title: `${topCategory} is driving your monthly spend`,
        description: `${(topShare * 100).toFixed(
          0,
        )}% of this month's expenses are in ${topCategory}. Setting a category cap can reduce overspending.`,
        action: `Create ${topCategory} budget`,
        priority: 85,
      });
    }
  }

  if (weekdayAverage > 0 && weekendAverage > weekdayAverage * 1.4) {
    suggestions.push({
      id: "weekend-spike",
      icon: "🗓️",
      title: "Weekend spending spike detected",
      description: `Weekend transactions average ₹${weekendAverage.toFixed(
        2,
      )}, which is much higher than weekday average of ₹${weekdayAverage.toFixed(2)}.`,
      action: "Create weekend budget",
      priority: 75,
    });
  }

  const upiSpend = paymentMethodTotals["UPI"] || 0;
  if (totalSpent > 0 && upiSpend / totalSpent > 0.7) {
    suggestions.push({
      id: "upi-heavy-spend",
      icon: "📱",
      title: "Most spending is through UPI",
      description:
        "Fast UPI payments can hide frequent small expenses. Add a daily spend cap to stay mindful.",
      action: "Set UPI spend tracker",
      priority: 65,
    });
  }

  if (projectedMonthSpend <= targetSpend) {
    const buffer = targetSpend - projectedMonthSpend;
    suggestions.push({
      id: "on-track-goal",
      icon: "✅",
      title: "You are on track for your savings goal",
      description: `You are projected to stay about ₹${buffer.toFixed(
        0,
      )} below your goal-adjusted spend target this month.`,
      action: "Auto-save the buffer",
      priority: 55,
    });
  }

  if (profile?.role === "student" && profile.monthlyPocketMoney > 0) {
    const allowanceUtilization = (totalSpent / profile.monthlyPocketMoney) * 100;
    if (allowanceUtilization > 70 && elapsedDays < daysInMonth * 0.75) {
      suggestions.push({
        id: "student-allowance-risk",
        icon: "🎓",
        title: "Pocket money may run out early",
        description: `You have used ${allowanceUtilization.toFixed(
          0,
        )}% of your monthly pocket money already. Prioritize essentials and reduce impulse orders this week.`,
        action: "Enable essentials-only mode",
        priority: 80,
      });
    }
  }

  if (profile?.role === "working_professional") {
    const travelSpend = categoryTotals["Travel"] || 0;
    if (travelSpend / Math.max(totalSpent, 1) > 0.2) {
      suggestions.push({
        id: "professional-commute-optimization",
        icon: "🚘",
        title: "Commute costs are high this month",
        description:
          "Your travel spend is above 20% of total. In Indian cities, combining metro/pass options with 2 WFH days can reduce monthly commute costs.",
        action: "Set commute budget",
        priority: 78,
      });
    }

    suggestions.push({
      id: "professional-sip-reminder",
      icon: "🏦",
      title: "Convert salary-date surplus into SIP",
      description:
        "After salary credit, move a fixed amount into SIP or emergency savings in the first week to avoid lifestyle drift.",
      action: "Create salary-day auto transfer",
      priority: 58,
    });
  }

  for (const goal of profile?.savingGoals || []) {
    const requiredPerDay = goal.amount / (goal.timelineMonths * 30);
    const possiblePerDay = Math.max((monthlyBudget - projectedMonthSpend) / 30, 0);
    if (possiblePerDay < requiredPerDay) {
      const gap = requiredPerDay - possiblePerDay;
      suggestions.push({
        id: `goal-gap-${goal.id}`,
        icon: "🎯",
        title: `Goal "${goal.name}" needs a tighter plan`,
        description: `To hit ₹${goal.amount} in ${goal.timelineMonths} months, save about ₹${requiredPerDay.toFixed(
          0,
        )}/day. Try reducing Food spend by around ₹${Math.max(gap, 30).toFixed(0)}/day.`,
        action: "Activate goal plan",
        priority: 95,
      });
    } else {
      suggestions.push({
        id: `goal-track-${goal.id}`,
        icon: "🌱",
        title: `Goal "${goal.name}" is realistic`,
        description: `Current pace supports this goal. Keep aside around ₹${requiredPerDay.toFixed(
          0,
        )}/day and avoid 2 unnecessary orders/week.`,
        action: "Continue this routine",
        priority: 60,
      });
    }
  }

  if (suggestions.length === 0) {
    suggestions.push({
      id: "default",
      icon: "💡",
      title: "No risk patterns detected right now",
      description:
        "Your spending pattern is stable this month. Keep logging expenses to unlock more personalized suggestions.",
      action: "Review weekly trends",
      priority: 10,
    });
  }

  return suggestions.sort((a, b) => b.priority - a.priority).slice(0, 5);
}
