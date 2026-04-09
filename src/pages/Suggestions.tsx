import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { getOnboardingProfile } from "@/lib/onboarding";
import { buildSmartSuggestions } from "@/lib/suggestionsEngine";
import { useExpenses } from "@/lib/expensesStore";
import { usePageReady } from "@/hooks/usePageReady";
import { PageSkeleton } from "@/components/ui/page-skeleton";

function getRelatableLine(suggestionId: string, role: "student" | "working_professional" | undefined): string {
  const lines: Record<string, string> = {
    "pace-over-budget":
      role === "student"
        ? "End-of-month wallet stress is real. A small daily cap can save your weekend plans."
        : "When month-end feels tight despite a good salary, it is usually pacing, not earning.",
    "top-category-concentration":
      role === "student"
        ? "One category quietly eating your pocket money is a classic student pattern."
        : "Most professionals overshoot in one comfort category - usually food or shopping.",
    "weekend-spike":
      "Weekends are fun, but two expensive outings can undo five disciplined weekdays.",
    "upi-heavy-spend":
      "UPI feels painless in the moment, but frequent small taps add up fast.",
    "on-track-goal":
      "You are doing what most people struggle to do: consistency over impulse.",
    "student-allowance-risk":
      "This is the same phase where many students start borrowing from next month.",
    "professional-commute-optimization":
      "Daily commute leaks are common in Indian cities. Tiny route changes compound into big savings.",
    "professional-sip-reminder":
      "If savings happen after spending, they rarely happen. Salary-day automation fixes that.",
    default: "Practical tweaks this week can create serious breathing room by month-end.",
  };
  return lines[suggestionId] || lines.default;
}

export default function Suggestions() {
  const isReady = usePageReady();
  const profile = getOnboardingProfile();
  const { expenseList } = useExpenses();
  const suggestions = buildSmartSuggestions(expenseList, profile);

  if (!isReady) {
    return <PageSkeleton />;
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Sparkles className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">Smart Suggestions</h1>
      </div>
      <p className="text-muted-foreground">
        Rule-based recommendations generated from spending patterns and goals.
      </p>

      <div className="space-y-4">
        {suggestions.map((s, i) => (
          <motion.div
            key={s.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.08 }}
            whileHover={{
              boxShadow: "0 0 0 1px hsl(var(--primary) / 0.22), 0 14px 30px rgba(0,0,0,0.12)",
            }}
          >
            <Card className="transition-shadow duration-300">
              <CardContent className="p-5 flex gap-4">
              <motion.span
                className="text-3xl shrink-0"
                animate={{ y: [0, -3, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut", delay: i * 0.1 }}
              >
                {s.icon}
              </motion.span>
              <div className="flex-1 space-y-2">
                <p className="font-semibold text-foreground">{s.title}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {s.description}
                </p>
                <p className="text-xs italic text-muted-foreground/90">
                  {getRelatableLine(s.id, profile?.role)}
                </p>
                <Button variant="outline" size="sm" className="text-xs mt-1">
                  {s.action}
                </Button>
              </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
