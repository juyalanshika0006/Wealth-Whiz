import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getStoredTheme, type AppThemeId } from "@/lib/themes";

export function ThemeDecorations() {
  const [themeId, setThemeId] = useState<AppThemeId>(() => getStoredTheme());

  useEffect(() => {
    const syncTheme = () => {
      const raw = document.documentElement.getAttribute("data-theme");
      if (raw) {
        setThemeId(raw as AppThemeId);
      } else {
        setThemeId(getStoredTheme());
      }
    };

    syncTheme();
    const observer = new MutationObserver(syncTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

    return () => observer.disconnect();
  }, []);

  if (!["hello-kitty", "spiderman", "batman"].includes(themeId)) {
    return null;
  }

  const decoMap: Record<string, string[]> = {
    "hello-kitty": ["🎀", "🩷", "🎀"],
    spiderman: ["🕸️", "🕷️", "🕸️"],
    batman: ["🦇", "🟡", "🦇"],
  };
  const items = decoMap[themeId] || [];

  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((item, index) => (
        <motion.span
          key={`${themeId}-${index}`}
          className="absolute text-4xl md:text-5xl opacity-75 drop-shadow-[0_0_16px_rgba(0,0,0,0.25)]"
          style={{
            top: `${12 + index * 16}%`,
            right: `${4 + (index % 2) * 10}%`,
          }}
          animate={{
            y: [0, -10, 0],
            rotate: [0, index % 2 === 0 ? 6 : -6, 0],
            opacity: [0.6, 0.95, 0.6],
            scale: [1, 1.06, 1],
          }}
          transition={{ duration: 3.6 + index, repeat: Infinity, ease: "easeInOut" }}
        >
          {item}
        </motion.span>
      ))}
    </div>
  );
}

