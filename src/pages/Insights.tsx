import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { motion } from "framer-motion";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { getOnboardingProfile } from "@/lib/onboarding";
import { useExpenses } from "@/lib/expensesStore";
import { buildPersonaInsights } from "@/lib/personaExperience";
import { sanitizeExpenses } from "@/lib/expenseValidation";
import { usePageReady } from "@/hooks/usePageReady";
import { PageSkeleton } from "@/components/ui/page-skeleton";

export default function Insights() {
  const isReady = usePageReady();
  const profile = getOnboardingProfile();
  const { expenseList } = useExpenses();
  const now = new Date();
  const currentMonth = now.toISOString().slice(0, 7);
  const previous = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const previousMonth = `${previous.getFullYear()}-${String(previous.getMonth() + 1).padStart(2, "0")}`;

  const validExpenses = sanitizeExpenses(expenseList);
  const monthExpenses = validExpenses.filter((expense) => expense.date.startsWith(currentMonth));
  const lastMonthExpenses = validExpenses.filter((expense) => expense.date.startsWith(previousMonth));
  const spentThisMonth = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const behaviorInsights = buildPersonaInsights(profile, spentThisMonth);

  const categoryTotals = monthExpenses.reduce<Record<string, number>>((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {});

  const categoryBreakdown = Object.entries(categoryTotals).map(([name, amount], index) => ({
    name,
    value: spentThisMonth > 0 ? Number(((amount / spentThisMonth) * 100).toFixed(1)) : 0,
    fill: ["hsl(30, 25%, 45%)", "hsl(30, 25%, 35%)", "hsl(30, 20%, 65%)", "hsl(25, 15%, 50%)", "hsl(35, 30%, 55%)"][
      index % 5
    ],
  }));

  const thisMonthByCategory = monthExpenses.reduce<Record<string, number>>((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {});
  const lastMonthByCategory = lastMonthExpenses.reduce<Record<string, number>>((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {});

  const categories = Array.from(new Set([...Object.keys(thisMonthByCategory), ...Object.keys(lastMonthByCategory)]));
  const comparisonData = categories.map((name) => ({
    name,
    thisMonth: thisMonthByCategory[name] || 0,
    lastMonth: lastMonthByCategory[name] || 0,
  }));

  if (!isReady) {
    return <PageSkeleton />;
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">Insights</h1>
      <p className="text-muted-foreground">
        Patterns and trends in your spending behavior.
      </p>

      {/* Behavior Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {behaviorInsights.map((insight, i) => (
          <Card key={i} className="animate-slide-up">
            <CardContent className="p-5 flex gap-4">
              <motion.span
                className="text-2xl shrink-0"
                animate={{ y: [0, -2, 0] }}
                transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut", delay: i * 0.1 }}
              >
                {insight.icon}
              </motion.span>
              <div>
                <p className="font-semibold text-foreground">{insight.title}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {insight.description}
                </p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryBreakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {categoryBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "hsl(30, 30%, 98%)",
                      border: "1px solid hsl(30, 15%, 88%)",
                      borderRadius: "12px",
                      fontSize: "13px",
                    }}
                    formatter={(value: number) => [`${value}%`, ""]}
                  />
                  <Legend
                    verticalAlign="bottom"
                    formatter={(value: string) => (
                      <span className="text-xs text-muted-foreground">{value}</span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Month Comparison */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">This Month vs Last Month</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={comparisonData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(30, 15%, 88%)" />
                  <XAxis
                    dataKey="name"
                    tick={{ fontSize: 12, fill: "hsl(25, 10%, 50%)" }}
                  />
                  <YAxis tick={{ fontSize: 12, fill: "hsl(25, 10%, 50%)" }} />
                  <Tooltip
                    contentStyle={{
                      background: "hsl(30, 30%, 98%)",
                      border: "1px solid hsl(30, 15%, 88%)",
                      borderRadius: "12px",
                      fontSize: "13px",
                    }}
                  />
                  <Legend
                    formatter={(value: string) => (
                      <span className="text-xs text-muted-foreground">{value}</span>
                    )}
                  />
                  <Bar
                    dataKey="thisMonth"
                    fill="hsl(30, 25%, 45%)"
                    radius={[4, 4, 0, 0]}
                    name="This Month"
                    animationDuration={700}
                  />
                  <Bar
                    dataKey="lastMonth"
                    fill="hsl(30, 20%, 75%)"
                    radius={[4, 4, 0, 0]}
                    name="Last Month"
                    animationBegin={140}
                    animationDuration={700}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
