import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
import { insights, categoryBreakdown, comparisonData } from "@/lib/mockData";

export default function Insights() {
  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">Insights</h1>
      <p className="text-muted-foreground">
        Patterns and trends in your spending behavior.
      </p>

      {/* Behavior Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {insights.map((insight, i) => (
          <Card key={i} className="animate-slide-up" style={{ animationDelay: `${i * 0.08}s` }}>
            <CardContent className="p-5 flex gap-4">
              <span className="text-2xl shrink-0">{insight.icon}</span>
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
                  />
                  <Bar
                    dataKey="lastMonth"
                    fill="hsl(30, 20%, 75%)"
                    radius={[4, 4, 0, 0]}
                    name="Last Month"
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
