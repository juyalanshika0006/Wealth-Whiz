import { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getOnboardingProfile } from "@/lib/onboarding";
import { useExpenses } from "@/lib/expensesStore";
import { sanitizeExpenses } from "@/lib/expenseValidation";

export default function FutureShock() {
  const profile = getOnboardingProfile();
  const { expenseList } = useExpenses();
  const [scenarioType, setScenarioType] = useState("");

  const [costPerUse, setCostPerUse] = useState("");
  const [frequency, setFrequency] = useState("");
  const [frequencyType, setFrequencyType] = useState("day");

  const [itemName, setItemName] = useState("");
  const [amount, setAmount] = useState("");

  const [monthlyCost, setMonthlyCost] = useState("");
  const [duration, setDuration] = useState("");

  const validExpenses = sanitizeExpenses(expenseList);
  const now = new Date();
  const monthKey = now.toISOString().slice(0, 7);
  const spentThisMonth = validExpenses
    .filter((entry) => entry.date.startsWith(monthKey))
    .reduce((sum, entry) => sum + entry.amount, 0);
  const monthlyBudget = profile?.monthlyBudget ?? 0;
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const remainingDays = Math.max(daysInMonth - now.getDate(), 1);
  const dailySaving = Math.max((monthlyBudget - spentThisMonth) / remainingDays, 1);

  const calculateImpact = () => {
    let monthlyImpact = 0;

    if (scenarioType === "habit") {
      if (frequencyType === "day") {
        monthlyImpact = Number(costPerUse || 0) * Number(frequency || 0) * 30;
      } else {
        monthlyImpact = Number(costPerUse || 0) * Number(frequency || 0) * 4;
      }
    }

    if (scenarioType === "purchase") {
      monthlyImpact = Number(amount || 0);
    }

    if (scenarioType === "subscription") {
      monthlyImpact = Number(monthlyCost || 0);
    }

    return monthlyImpact;
  };

  const monthlyImpact = calculateImpact();
  const yearlyImpact = monthlyImpact * 12;
  const delayInDays = profile?.savingGoals?.length ? monthlyImpact / dailySaving : 0;
  const displayName = scenarioType === "purchase" ? itemName.trim() || "This purchase" : "This scenario";

  const selectedSummary = useMemo(() => {
    if (scenarioType === "habit") return "Habit Impact";
    if (scenarioType === "purchase") return "One-time Purchase Impact";
    if (scenarioType === "subscription") return "Subscription Impact";
    return "Choose a scenario to simulate";
  }, [scenarioType]);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl font-bold text-foreground">Future Shock Simulator</h1>
        <p className="text-muted-foreground">
          Simulate spending decisions and understand their impact before you commit.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Scenario Selection</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <Button variant={scenarioType === "habit" ? "default" : "outline"} onClick={() => setScenarioType("habit")}>
              Habit (daily/weekly)
            </Button>
            <Button
              variant={scenarioType === "purchase" ? "default" : "outline"}
              onClick={() => setScenarioType("purchase")}
            >
              One-time Purchase
            </Button>
            <Button
              variant={scenarioType === "subscription" ? "default" : "outline"}
              onClick={() => setScenarioType("subscription")}
            >
              Subscription
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="transition-all duration-300">
        <CardHeader>
          <CardTitle className="text-lg">{selectedSummary}</CardTitle>
        </CardHeader>
        <CardContent>
          {scenarioType === "habit" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="costPerUse">Cost per use (₹)</Label>
                <Input
                  id="costPerUse"
                  type="number"
                  min={0}
                  value={costPerUse}
                  onChange={(event) => setCostPerUse(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="frequency">Frequency</Label>
                <Input
                  id="frequency"
                  type="number"
                  min={0}
                  value={frequency}
                  onChange={(event) => setFrequency(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="frequencyType">Frequency type</Label>
                <select
                  id="frequencyType"
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={frequencyType}
                  onChange={(event) => setFrequencyType(event.target.value)}
                >
                  <option value="day">Per day</option>
                  <option value="week">Per week</option>
                </select>
              </div>
            </div>
          )}

          {scenarioType === "purchase" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="itemName">Item name</Label>
                <Input id="itemName" value={itemName} onChange={(event) => setItemName(event.target.value)} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="amount">Amount (₹)</Label>
                <Input
                  id="amount"
                  type="number"
                  min={0}
                  value={amount}
                  onChange={(event) => setAmount(event.target.value)}
                />
              </div>
            </div>
          )}

          {scenarioType === "subscription" && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="monthlyCost">Monthly cost (₹)</Label>
                <Input
                  id="monthlyCost"
                  type="number"
                  min={0}
                  value={monthlyCost}
                  onChange={(event) => setMonthlyCost(event.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="duration">Duration (months)</Label>
                <Input
                  id="duration"
                  type="number"
                  min={1}
                  value={duration}
                  onChange={(event) => setDuration(event.target.value)}
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {scenarioType ? (
        <Card className="bg-accent/20 border-accent transition-all duration-300">
          <CardHeader>
            <CardTitle className="text-lg">Impact Results</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <p className="text-foreground font-medium">
              {displayName} will cost you ₹{monthlyImpact.toFixed(0)} per month
            </p>
            {scenarioType === "habit" ? (
              <p className="text-muted-foreground">₹{yearlyImpact.toFixed(0)} per year</p>
            ) : (
              <p className="text-muted-foreground">One-time cost: ₹{monthlyImpact.toFixed(0)}</p>
            )}

            {scenarioType === "subscription" && Number(duration || 0) > 0 && (
              <p className="text-muted-foreground">
                Total over {duration} months: ₹{(monthlyImpact * Number(duration)).toFixed(0)}
              </p>
            )}

            {profile?.savingGoals?.length ? (
              <p className="text-sm text-destructive">
                This will delay your goal by {delayInDays.toFixed(1)} days.
              </p>
            ) : (
              <p className="text-sm text-muted-foreground">
                Add a saving goal in settings to see goal delay impact.
              </p>
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

