import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, ArrowRight } from "lucide-react";
import { categoryEmoji } from "@/lib/mockData";
import { useExpenses } from "@/lib/expensesStore";

export default function Predictions() {
  const { expenseList } = useExpenses();
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonthIndex = now.getMonth();
  const currentMonth = `${currentYear}-${String(currentMonthIndex + 1).padStart(2, "0")}`;
  const daysInMonth = new Date(currentYear, currentMonthIndex + 1, 0).getDate();
  const dayOfMonth = now.getDate();

  const monthExpenses = expenseList.filter((expense) => expense.date.startsWith(currentMonth));
  const totalCurrent = monthExpenses.reduce((sum, expense) => sum + expense.amount, 0);
  const dailyAverage = dayOfMonth > 0 ? totalCurrent / dayOfMonth : 0;
  const totalPredicted = dailyAverage * daysInMonth;
  const diff = totalPredicted - totalCurrent;
  const diffPercent = totalCurrent > 0 ? ((diff / totalCurrent) * 100).toFixed(1) : "0.0";

  const categoryCurrentMap = monthExpenses.reduce<Record<string, number>>((acc, expense) => {
    acc[expense.category] = (acc[expense.category] || 0) + expense.amount;
    return acc;
  }, {});

  const breakdown = Object.entries(categoryCurrentMap).map(([category, currentAmount]) => {
    const share = totalCurrent > 0 ? currentAmount / totalCurrent : 0;
    const predictedAmount = share * totalPredicted;
    return {
      category,
      current: currentAmount,
      predicted: predictedAmount,
    };
  });

  const displayBreakdown =
    breakdown.length > 0
      ? breakdown
      : [{ category: "General", current: totalCurrent, predicted: totalPredicted }];

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">Monthly Predictions</h1>
      <p className="text-muted-foreground">
        Projected monthly spending from your current daily average this month.
      </p>

      {/* Featured Card */}
      <Card className="bg-gradient-to-br from-primary/10 to-accent border-primary/20">
        <CardContent className="p-6 md:p-8">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2.5 rounded-xl bg-primary/15">
              <TrendingUp className="h-6 w-6 text-primary" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">
                Estimated Next Month
              </p>
              <p className="text-3xl font-bold text-foreground">
                ₹{totalPredicted.toFixed(0)}
              </p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {diff > 0 ? "↑" : "↓"} {Math.abs(Number(diffPercent))}%{" "}
            {diff > 0 ? "increase" : "decrease"} compared to this month ($
            ₹{totalCurrent.toFixed(0)})
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Daily average: ₹{dailyAverage.toFixed(0)} over {dayOfMonth} day
            {dayOfMonth === 1 ? "" : "s"}
          </p>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Breakdown by Category</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {displayBreakdown.map((p) => {
            const pctOfTotal =
              totalPredicted > 0 ? Math.round((p.predicted / totalPredicted) * 100) : 0;
            const change = p.predicted - p.current;
            return (
              <div key={p.category} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium text-foreground">
                    <span>{categoryEmoji[p.category] || "🏷️"}</span>
                    {p.category}
                  </span>
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span>₹{p.current.toFixed(0)}</span>
                    <ArrowRight className="h-3 w-3" />
                    <span className="font-semibold text-foreground">
                      ₹{p.predicted.toFixed(0)}
                    </span>
                    <span
                      className={`text-xs ${
                        change > 0 ? "text-destructive" : "text-wealth-success"
                      }`}
                    >
                      {change > 0 ? "+" : ""}
                      {change.toFixed(0)}
                    </span>
                  </span>
                </div>
                <Progress value={pctOfTotal} className="h-2" />
              </div>
            );
          })}
        </CardContent>
      </Card>
    </div>
  );
}
