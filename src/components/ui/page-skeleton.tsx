import { motion } from "framer-motion";

export function PageSkeleton() {
  return (
    <div className="space-y-4">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="h-28 rounded-xl border border-border bg-card/70"
          animate={{ backgroundPositionX: ["0%", "100%"] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "linear", delay: i * 0.1 }}
          style={{
            backgroundImage:
              "linear-gradient(90deg, hsl(var(--card)) 0%, hsl(var(--accent) / 0.6) 50%, hsl(var(--card)) 100%)",
            backgroundSize: "200% 100%",
          }}
        />
      ))}
    </div>
  );
}

