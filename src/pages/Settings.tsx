import { FormEvent, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  getOnboardingProfile,
  saveOnboardingProfile,
  type OnboardingProfile,
  type SavingGoal,
} from "@/lib/onboarding";

type SalaryRange = Extract<OnboardingProfile, { role: "working_professional" }>["salaryRange"];

const SALARY_OPTIONS: SalaryRange[] = [
  "₹0 - ₹20k",
  "₹20k - ₹40k",
  "₹40k - ₹80k",
  "₹80k - ₹1.2L",
  "₹1.2L - ₹1.5L",
  "₹1.5L+",
];

export default function Settings() {
  const profile = getOnboardingProfile();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [monthlyPocketMoney, setMonthlyPocketMoney] = useState(
    profile?.role === "student" ? String(profile.monthlyPocketMoney) : "",
  );
  const [salaryRange, setSalaryRange] = useState<SalaryRange>(
    profile?.role === "working_professional" ? profile.salaryRange : "₹20k - ₹40k",
  );
  const [goals, setGoals] = useState<SavingGoal[]>(
    profile?.savingGoals?.length
      ? profile.savingGoals
      : [{ id: crypto.randomUUID(), name: "", amount: 0, timelineMonths: 1 }],
  );

  const roleLabel = useMemo(() => {
    if (!profile) return "Unknown";
    return profile.role === "student" ? "Student" : "Working Professional";
  }, [profile]);

  if (!profile) {
    return (
      <div className="max-w-2xl mx-auto">
        <Card>
          <CardHeader>
            <CardTitle>Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              No profile found. Please complete onboarding first.
            </p>
            <Button asChild>
              <a href="/onboarding">Go to onboarding</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const updateGoal = (goalId: string, field: keyof SavingGoal, value: string | number) => {
    setGoals((prev) =>
      prev.map((goal) => (goal.id === goalId ? { ...goal, [field]: value } : goal)),
    );
  };

  const addGoal = () => {
    setGoals((prev) => [...prev, { id: crypto.randomUUID(), name: "", amount: 0, timelineMonths: 1 }]);
  };

  const removeGoal = (goalId: string) => {
    setGoals((prev) => (prev.length === 1 ? prev : prev.filter((goal) => goal.id !== goalId)));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    const normalizedGoals = goals
      .map((goal) => ({
        ...goal,
        name: goal.name.trim(),
        amount: Number(goal.amount),
        timelineMonths: Number(goal.timelineMonths),
      }))
      .filter((goal) => goal.name.length > 0);

    if (normalizedGoals.length === 0) {
      setError("Please keep at least one valid saving goal.");
      return;
    }

    const invalidGoal = normalizedGoals.some(
      (goal) => !Number.isFinite(goal.amount) || goal.amount <= 0 || goal.timelineMonths <= 0,
    );
    if (invalidGoal) {
      setError("Please enter valid goal amount and timeline.");
      return;
    }

    if (profile.role === "student") {
      const parsedPocketMoney = Number(monthlyPocketMoney);
      if (!Number.isFinite(parsedPocketMoney) || parsedPocketMoney <= 0) {
        setError("Please enter valid monthly pocket money.");
        return;
      }
      saveOnboardingProfile({
        ...profile,
        monthlyPocketMoney: parsedPocketMoney,
        savingGoals: normalizedGoals,
      });
      setSuccess("Student settings updated successfully.");
      return;
    }

    saveOnboardingProfile({
      ...profile,
      salaryRange,
      savingGoals: normalizedGoals,
    });
    setSuccess("Working professional settings updated successfully.");
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">Settings</h1>
      <p className="text-muted-foreground">
        Update your profile inputs and savings goals for personalized guidance.
      </p>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{roleLabel} Profile</CardTitle>
        </CardHeader>
        <CardContent>
          <form className="space-y-5" onSubmit={handleSubmit}>
            {profile.role === "student" ? (
              <div className="space-y-2">
                <Label htmlFor="monthlyPocketMoney">Monthly pocket money (₹)</Label>
                <Input
                  id="monthlyPocketMoney"
                  type="number"
                  min={0}
                  step="1"
                  value={monthlyPocketMoney}
                  onChange={(event) => setMonthlyPocketMoney(event.target.value)}
                />
              </div>
            ) : (
              <div className="space-y-2">
                <Label htmlFor="salaryRange">Salary range</Label>
                <select
                  id="salaryRange"
                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                  value={salaryRange}
                  onChange={(event) => setSalaryRange(event.target.value as SalaryRange)}
                >
                  {SALARY_OPTIONS.map((option) => (
                    <option key={option}>{option}</option>
                  ))}
                </select>
              </div>
            )}

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label>Saving goals</Label>
                <Button type="button" variant="outline" size="sm" onClick={addGoal}>
                  Add goal
                </Button>
              </div>

              {goals.map((goal, index) => (
                <div key={goal.id} className="grid grid-cols-1 gap-3 rounded-lg border border-border p-3 md:grid-cols-4">
                  <Input
                    className="md:col-span-2"
                    placeholder={`Goal ${index + 1} name`}
                    value={goal.name}
                    onChange={(event) => updateGoal(goal.id, "name", event.target.value)}
                  />
                  <Input
                    type="number"
                    min={0}
                    step="1"
                    placeholder="Amount (₹)"
                    value={goal.amount || ""}
                    onChange={(event) => updateGoal(goal.id, "amount", Number(event.target.value))}
                  />
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min={1}
                      step="1"
                      placeholder="Timeline (months)"
                      value={goal.timelineMonths || ""}
                      onChange={(event) => updateGoal(goal.id, "timelineMonths", Number(event.target.value))}
                    />
                    <Button type="button" variant="ghost" onClick={() => removeGoal(goal.id)}>
                      Remove
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            {success ? <p className="text-sm text-wealth-success">{success}</p> : null}

            <Button type="submit">Save settings</Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

