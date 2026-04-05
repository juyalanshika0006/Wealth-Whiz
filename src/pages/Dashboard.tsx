import { useState } from "react";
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
import { DollarSign, PiggyBank, TrendingDown } from "lucide-react";
import { dailyData, weeklyData, monthlyData, expenses, categoryEmoji } from "@/lib/mockData";

type Period = "daily" | "weekly" | "monthly";

const chartData: Record<Period, typeof dailyData> = {
  daily: dailyData,
  weekly: weeklyData,
  monthly: monthlyData,
};

export default function Dashboard() {
  const [period, setPeriod] = useState<Period>("daily");

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const recentExpenses = expenses.slice(0, 5);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      {/* Greeting */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-foreground">
          Good morning, Alex 👋
        </h1>
        <p className="text-muted-foreground mt-1">{today}</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="animate-slide-up">
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-accent">
                <DollarSign className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Spent</p>
                <p className="text-2xl font-bold text-foreground">$1,845</p>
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
                <p className="text-2xl font-bold text-foreground">$655</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="animate-slide-up" style={{ animationDelay: "0.2s" }}>
          <CardContent className="p-5">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-accent">
                <TrendingDown className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Savings Rate</p>
                <p className="text-2xl font-bold text-foreground">26%</p>
              </div>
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
                <BarChart data={chartData[period]}>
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
                <LineChart data={chartData[period]}>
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

      {/* Recent Transactions */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Transactions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentExpenses.map((expense) => (
              <div
                key={expense.id}
                className="flex items-center justify-between py-2.5 border-b border-border last:border-0"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{categoryEmoji[expense.category]}</span>
                  <div>
                    <p className="text-sm font-medium text-foreground">
                      {expense.description}
                    </p>
                    <p className="text-xs text-muted-foreground">{expense.date}</p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-foreground">
                  -${expense.amount.toFixed(2)}
                </span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
