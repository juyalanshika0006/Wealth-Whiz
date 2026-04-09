import { FormEvent, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { saveOnboardingProfile, type SavingGoal, type UserRole } from "@/lib/onboarding";
import { buildPersonaExpenses } from "@/lib/personaExperience";
import { saveStoredExpenses } from "@/lib/expensesStore";

type AuthMode = "signin" | "signup";
type OnboardingStep = "auth" | "profile";

type FormState = {
  fullName: string;
  monthlyPocketMoney: string;
  salaryRange: "₹0 - ₹20k" | "₹20k - ₹40k" | "₹40k - ₹80k" | "₹80k - ₹1.2L" | "₹1.2L - ₹1.5L" | "₹1.5L+";
  authEmail: string;
  authPassword: string;
};

const initialFormState: FormState = {
  fullName: "",
  monthlyPocketMoney: "",
  salaryRange: "₹20k - ₹40k",
  authEmail: "",
  authPassword: "",
};

export default function Onboarding() {
  const [step, setStep] = useState<OnboardingStep>("auth");
  const [authMode, setAuthMode] = useState<AuthMode>("signin");
  const [role, setRole] = useState<UserRole>("student");
  const [formState, setFormState] = useState<FormState>(initialFormState);
  const [goals, setGoals] = useState<SavingGoal[]>([
    { id: crypto.randomUUID(), name: "", amount: 0, timelineMonths: 1 },
  ]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const updateField = (field: keyof FormState, value: string) => {
    setFormState((prev) => ({ ...prev, [field]: value }));
  };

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

    const fullName = formState.fullName.trim();

    if (!fullName) {
      setError("Please enter your full name.");
      return;
    }

    const normalizedGoals = goals
      .map((goal) => ({
        ...goal,
        name: goal.name.trim(),
        amount: Number(goal.amount),
        timelineMonths: Number(goal.timelineMonths),
      }))
      .filter((goal) => goal.name.length > 0);

    if (normalizedGoals.length === 0) {
      setError("Please add at least one saving goal.");
      return;
    }

    const invalidGoal = normalizedGoals.some(
      (goal) => !Number.isFinite(goal.amount) || goal.amount <= 0 || goal.timelineMonths <= 0,
    );
    if (invalidGoal) {
      setError("Please enter valid amount and timeline for each goal.");
      return;
    }

    if (role === "student") {
      const monthlyPocketMoney = Number(formState.monthlyPocketMoney);
      if (!Number.isFinite(monthlyPocketMoney) || monthlyPocketMoney <= 0) {
        setError("Please enter valid monthly pocket money.");
        return;
      }
      const studentProfile = {
        role: "student",
        fullName,
        monthlyPocketMoney,
        monthlyBudget: 1500,
        savingGoals: normalizedGoals,
      } as const;
      saveOnboardingProfile(studentProfile);
      saveStoredExpenses(buildPersonaExpenses(studentProfile));
      navigate("/", { replace: true });
      return;
    }

    const professionalProfile = {
      role: "working_professional",
      fullName,
      monthlyBudget: 32646,
      salaryRange: formState.salaryRange,
      savingGoals: normalizedGoals,
    } as const;
    saveOnboardingProfile(professionalProfile);
    saveStoredExpenses(buildPersonaExpenses(professionalProfile));
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-screen bg-background px-4 py-10">
      <div className="mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <div className="mb-2 flex justify-center">
              <img
                src="/wealthwhiz-logo.png"
                alt="WealthWhiz logo"
                className="h-24 w-24 rounded-full object-cover sm:h-28 sm:w-28"
              />
            </div>
            <CardTitle className="text-2xl">
              {step === "auth" ? "Sign in to WealthWhiz" : "Complete your profile"}
            </CardTitle>
            <p className="text-center text-sm italic text-muted-foreground">
              Where Every Penny Finds Purpose
            </p>
            <CardDescription>
              {step === "auth"
                ? "Login or sign up to begin your personalized finance journey."
                : "Tell us your lifestyle, budget, and savings goals."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {step === "auth" ? (
              <form
                className="space-y-6"
                onSubmit={(event) => {
                  event.preventDefault();
                  setError("");
                  const email = formState.authEmail.trim();
                  const password = formState.authPassword.trim();
                  if (!email || !password) {
                    setError("Please enter email and password.");
                    return;
                  }
                  setStep("profile");
                }}
              >
                <div className="space-y-3">
                  <Label>Choose access mode</Label>
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      type="button"
                      variant={authMode === "signin" ? "default" : "outline"}
                      onClick={() => setAuthMode("signin")}
                    >
                      Sign In
                    </Button>
                    <Button
                      type="button"
                      variant={authMode === "signup" ? "default" : "outline"}
                      onClick={() => setAuthMode("signup")}
                    >
                      Sign Up
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="authEmail">Email</Label>
                  <Input
                    id="authEmail"
                    type="email"
                    value={formState.authEmail}
                    onChange={(event) => updateField("authEmail", event.target.value)}
                    placeholder="you@example.com"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="authPassword">Password</Label>
                  <Input
                    id="authPassword"
                    type="password"
                    value={formState.authPassword}
                    onChange={(event) => updateField("authPassword", event.target.value)}
                    placeholder="Enter password"
                  />
                </div>
                {error ? <p className="text-sm text-destructive">{error}</p> : null}
                <Button type="submit">{authMode === "signin" ? "Continue to profile" : "Create account"}</Button>
              </form>
            ) : (
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="space-y-3">
                <Label>I am a</Label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Button
                    type="button"
                    variant={role === "student" ? "default" : "outline"}
                    onClick={() => setRole("student")}
                  >
                    Student
                  </Button>
                  <Button
                    type="button"
                    variant={role === "working_professional" ? "default" : "outline"}
                    onClick={() => setRole("working_professional")}
                  >
                    Working Professional
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2 space-y-2">
                  <Label htmlFor="fullName">Full name</Label>
                  <Input
                    id="fullName"
                    value={formState.fullName}
                    onChange={(event) => updateField("fullName", event.target.value)}
                    placeholder="Alex Johnson"
                  />
                </div>

                {role === "student" ? (
                  <div className="sm:col-span-2 space-y-2">
                    <Label htmlFor="monthlyPocketMoney">Monthly pocket money (₹)</Label>
                    <Input
                      id="monthlyPocketMoney"
                      type="number"
                      min={0}
                      step="1"
                      value={formState.monthlyPocketMoney}
                      onChange={(event) => updateField("monthlyPocketMoney", event.target.value)}
                      placeholder="5000"
                    />
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="salaryRange">Salary range</Label>
                      <select
                        id="salaryRange"
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
                        value={formState.salaryRange}
                        onChange={(event) => updateField("salaryRange", event.target.value as FormState["salaryRange"])}
                      >
                        <option>₹0 - ₹20k</option>
                        <option>₹20k - ₹40k</option>
                        <option>₹40k - ₹80k</option>
                        <option>₹80k - ₹1.2L</option>
                        <option>₹1.2L - ₹1.5L</option>
                        <option>₹1.5L+</option>
                      </select>
                    </div>
                  </>
                )}
              </div>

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
                      placeholder={`Goal ${index + 1} name (e.g. New phone)`}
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

              <Button type="submit" className="w-full sm:w-auto">
                Complete onboarding
              </Button>
            </form>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
