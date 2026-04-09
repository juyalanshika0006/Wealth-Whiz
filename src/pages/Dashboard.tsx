import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { DollarSign, PiggyBank, Target } from "lucide-react";
import { categoryEmoji } from "@/lib/mockData";
import { getOnboardingProfile } from "@/lib/onboarding";
import { useExpenses } from "@/lib/expensesStore";
import { sanitizeExpenses } from "@/lib/expenseValidation";
import { usePageReady } from "@/hooks/usePageReady";
import { PageSkeleton } from "@/components/ui/page-skeleton";

type Period = "daily" | "weekly" | "monthly";

const STUDENT_QUOTES = [
  "Skipped one random snack today? Your future self just sent a thank-you UPI.",
  "Your wallet is on a student diet. Keep feeding it discipline, not impulse orders.",
  "Saving in college is like attendance - hard, but it saves your future grade.",
  "Every rupee you do not spend now is one less panic moment at month-end.",
];

const PROFESSIONAL_QUOTES = [
  "You worked hard for that salary. Let your money do overtime too.",
  "If coffee runs your mornings, savings should run on auto mode.",
  "Budgeting is basically telling your salary where to go before it ghost-leaves.",
  "Money does not need motivation, it needs instructions. You are giving both.",
];

function getTimeGreeting(date: Date): string {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export default function Dashboard() {
  const isReady = usePageReady();
  const [period, setPeriod] = useState<Period>("daily");
  const profile = getOnboardingProfile();
  const firstName = profile?.fullName.trim().split(" ")[0] || "Alex";
  const monthlyBudget = profile?.monthlyBudget ?? 2500;
  const { expenseList } = useExpenses();
  const validExpenseList = sanitizeExpenses(expenseList);

  const now = new Date();
  const currentMonth = now.toISOString().slice(0, 7);
  const spentThisMonth = validExpenseList
    .filter((expense) => expense.date.startsWith(currentMonth))
    .reduce((sum, expense) => sum + expense.amount, 0);
  const budgetLeft = Math.max(monthlyBudget - spentThisMonth, 0);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const remainingDays = Math.max(daysInMonth - now.getDate(), 1);
  const safeDailyLimit = budgetLeft / remainingDays;
  const todayKey = now.toISOString().slice(0, 10);
  const todaySpend = validExpenseList
    .filter((expense) => expense.date === todayKey)
    .reduce((sum, expense) => sum + expense.amount, 0);
  const dailyGoal = monthlyBudget / daysInMonth;
  const savedFromDailyGoal = dailyGoal - todaySpend;
  const quotePool = profile?.role === "student" ? STUDENT_QUOTES : PROFESSIONAL_QUOTES;
  const quoteIndex = now.getDate() % quotePool.length;
  const quote = quotePool[quoteIndex];
  const greeting = getTimeGreeting(now);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const recentExpenses = validExpenseList.slice(0, 5);
  const monthEntries = validExpenseList.filter((expense) => expense.date.startsWith(currentMonth));
  const dailyTotals = monthEntries.reduce<Record<string, number>>((acc, expense) => {
    const day = expense.date.slice(8, 10);
    acc[day] = (acc[day] || 0) + expense.amount;
    return acc;
  }, {});
  const dailyChartData = Object.entries(dailyTotals)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([day, amount]) => ({ name: day, amount }));

  const weeklyMap = monthEntries.reduce<Record<string, number>>((acc, expense) => {
    const day = Number(expense.date.slice(8, 10));
    const week = Math.min(4, Math.floor((day - 1) / 7) + 1);
    const key = `W${week}`;
    acc[key] = (acc[key] || 0) + expense.amount;
    return acc;
  }, {});
  const weeklyChartData = ["W1", "W2", "W3", "W4"].map((name) => ({
    name,
    amount: weeklyMap[name] || 0,
  }));

  const monthName = now.toLocaleDateString("en-IN", { month: "short" });
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthKey = `${prevDate.getFullYear()}-${String(prevDate.getMonth() + 1).padStart(2, "0")}`;
  const prevSpent = validExpenseList
    .filter((expense) => expense.date.startsWith(prevMonthKey))
    .reduce((sum, expense) => sum + expense.amount, 0);
  const monthlyChartData = [
    { name: prevDate.toLocaleDateString("en-IN", { month: "short" }), amount: prevSpent },
    { name: monthName, amount: spentThisMonth },
    { name: "Projected", amount: (spentThisMonth / Math.max(now.getDate(), 1)) * daysInMonth },
  ];
  const dynamicChartData: Record<Period, { name: string; amount: number }[]> = {
    daily: dailyChartData,
    weekly: weeklyChartData,
    monthly: monthlyChartData,
  };
  const goalCards = (profile?.savingGoals || []).map((goal) => {
    const monthlyTarget = goal.amount / goal.timelineMonths;
    const elapsedRatio = now.getDate() / daysInMonth;
    const shouldHaveSavedByNow = monthlyTarget * elapsedRatio;
    const currentSaved = Math.min(monthlyTarget, Math.max(monthlyTarget - spentThisMonth / 8, 0));
    const progressPercent = Math.max(0, Math.min(100, (currentSaved / monthlyTarget) * 100));
    const requiredPerDay = Math.max((goal.amount - currentSaved) / (goal.timelineMonths * 30), 0);
    const behind = currentSaved < shouldHaveSavedByNow;

    return {
      ...goal,
      progressPercent,
      requiredPerDay,
      behind,
      currentSaved,
    };
  });

  if (!isReady) {
    return <PageSkeleton />;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
          {greeting}, {firstName} 👋
        </h1>
        <p className="text-muted-foreground mt-1">{today}</p>
        <div className="mt-3 rounded-xl border border-primary/20 bg-primary/10 px-4 py-3 text-sm text-foreground animate-fade-in">
          💬 {quote}
        </div>
        <div className="mt-3">
          <Button asChild>
            <Link to="/future-shock">Simulate Spending Impact</Link>
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="animate-slide-up">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-accent">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="text-2xl font-bold text-foreground">₹{spentThisMonth.toFixed(0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-slide-up" style={{ animationDelay: "0.1s" }}>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-accent">
                <PiggyBank className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Budget Left</p>
                <p className="text-2xl font-bold text-foreground">₹{budgetLeft.toFixed(0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-accent">
                <Target className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Safe Daily Limit</p>
                <p className="text-2xl font-bold text-foreground">₹{safeDailyLimit.toFixed(0)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  for {remainingDays} day{remainingDays === 1 ? "" : "s"} left this month
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-slide-up" style={{ animationDelay: "0.3s" }}>
          <CardContent className="p-5">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Daily Goal Check</p>
              <p className="text-2xl font-bold text-foreground">
                {savedFromDailyGoal >= 0 ? "+" : "-"}₹{Math.abs(savedFromDailyGoal).toFixed(0)}
              </p>
              <p className="text-xs text-muted-foreground">
                Daily goal ₹{dailyGoal.toFixed(0)} vs today spend ₹{todaySpend.toFixed(0)}
              </p>
              <p className={`text-xs font-medium ${savedFromDailyGoal >= 0 ? "text-wealth-success" : "text-destructive"}`}>
                {savedFromDailyGoal >= 0
                  ? "Great! You are under your daily goal."
                  : "Overshot today. Recover with a lighter tomorrow."}
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expense Chart */}
      <Card>
        <CardHeader className="pb-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <CardTitle className="text-lg">Spending Overview</CardTitle>
            <div className="flex gap-1 bg-accent rounded-lg p-1">
              {(["daily", "weekly", "monthly"] as Period[]).map((p) => (
                <Button
                  key={p}
                  variant={period === p ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setPeriod(p)}
                  className="text-xs capitalize"
                >
                  {p}
                </Button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              {period === "daily" ? (
                <BarChart data={dynamicChartData[period]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(30, 15%, 88%)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "hsl(25, 10%, 50%)" }} />
                  <YAxis tick={{ fontSize: 12, fill: "hsl(25, 10%, 50%)" }} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(30, 30%, 98%)",
                      border: "1px solid hsl(30, 15%, 88%)",
                      borderRadius: "12px",
                      fontSize: "13px",
                    }}
                  />
                  <Bar dataKey="amount" fill="hsl(30, 25%, 45%)" radius={[6, 6, 0, 0]} />
                </BarChart>
              ) : (
                <LineChart data={dynamicChartData[period]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(30, 15%, 88%)" />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: "hsl(25, 10%, 50%)" }} />
                  <YAxis tick={{ fontSize: 12, fill: "hsl(25, 10%, 50%)" }} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(30, 30%, 98%)",
                      border: "1px solid hsl(30, 15%, 88%)",
                      borderRadius: "12px",
                      fontSize: "13px",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="amount"
                    stroke="hsl(30, 25%, 45%)"
                    strokeWidth={2.5}
                    dot={{ fill: "hsl(30, 25%, 45%)", r: 4 }}
                  />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {goalCards.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Goal Guidance</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {goalCards.map((goal) => (
              <div key={goal.id} className="space-y-2 rounded-xl border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold text-foreground">{goal.name}</p>
                  <span className="text-xs text-muted-foreground">
                    ₹{goal.currentSaved.toFixed(0)} / ₹{goal.amount.toFixed(0)}
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-accent">
                  <motion.div
                    className="h-full rounded-full bg-primary"
                    initial={{ width: 0 }}
                    animate={{ width: `${goal.progressPercent}%` }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </div>
                <p className="text-sm text-muted-foreground">
                  You need to save <span className="font-semibold text-foreground">₹{goal.requiredPerDay.toFixed(0)}/day</span> to reach this goal.
                </p>
                {goal.behind && (
                  <p className="text-sm font-medium text-destructive">
                    You are falling behind this goal. Consider reducing discretionary spends.
                  </p>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentExpenses.map((expense) => (
              <motion.div
                key={expense.id}
                className="flex items-center justify-between py-2.5 border-b border-border last:border-0"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{categoryEmoji[expense.category] || "🏷️"}</span>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {expense.description}
                    </p>
                    <p className="text-xs text-muted-foreground">{expense.date}</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-foreground">
                  -₹{expense.amount.toFixed(0)}
                </span>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
