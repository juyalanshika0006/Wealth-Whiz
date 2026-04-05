import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles } from "lucide-react";
import { suggestions } from "@/lib/mockData";

export default function Suggestions() {
  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-center gap-3">
        <Sparkles className="h-6 w-6 text-primary" />
        <h1 className="text-2xl font-bold text-foreground">Smart Suggestions</h1>
      </div>
      <p className="text-muted-foreground">
        Personalized tips based on your spending habits to help you save more.
      </p>

      <div className="space-y-4">
        {suggestions.map((s, i) => (
          <Card
            key={s.id}
            className="animate-slide-up hover:shadow-md transition-shadow"
            style={{ animationDelay: `${i * 0.08}s` }}
          >
            <CardContent className="p-5 flex gap-4">
              <span className="text-3xl shrink-0">{s.icon}</span>
              <div className="flex-1 space-y-2">
                <p className="font-semibold text-foreground">{s.title}</p>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {s.description}
                </p>
                <Button variant="outline" size="sm" className="text-xs mt-1">
                  {s.action}
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
