import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, ArrowRight } from "lucide-react";
import { predictions, categoryEmoji } from "@/lib/mockData";

export default function Predictions() {
  const totalPredicted = predictions.reduce((s, p) => s + p.predicted, 0);
  const totalCurrent = predictions.reduce((s, p) => s + p.current, 0);
  const diff = totalPredicted - totalCurrent;
  const diffPercent = ((diff / totalCurrent) * 100).toFixed(1);

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">Monthly Predictions</h1>
      <p className="text-muted-foreground">
        AI-estimated spending forecast for next month based on your patterns.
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
                ${totalPredicted.toLocaleString()}
              </p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">
            {diff > 0 ? "↑" : "↓"} {Math.abs(Number(diffPercent))}%{" "}
            {diff > 0 ? "increase" : "decrease"} compared to this month ($
            {totalCurrent.toLocaleString()})
          </p>
        </CardContent>
      </Card>

      {/* Category Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Breakdown by Category</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5">
          {predictions.map((p) => {
            const pctOfTotal = Math.round((p.predicted / totalPredicted) * 100);
            const change = p.predicted - p.current;
            return (
              <div key={p.category} className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium text-foreground">
                    <span>{categoryEmoji[p.category]}</span>
                    {p.category}
                  </span>
                  <span className="flex items-center gap-2 text-muted-foreground">
                    <span>${p.current}</span>
                    <ArrowRight className="h-3 w-3" />
                    <span className="font-semibold text-foreground">
                      ${p.predicted}
                    </span>
                    <span
                      className={`text-xs ${
                        change > 0 ? "text-destructive" : "text-wealth-success"
                      }`}
                    >
                      {change > 0 ? "+" : ""}
                      {change}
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
