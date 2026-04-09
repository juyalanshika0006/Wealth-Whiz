import { useEffect, useState } from "react";
import { Palette } from "lucide-react";
import {
  CHARACTER_THEMES,
  COLOR_THEMES,
  getStoredTheme,
  isThemeId,
  setStoredTheme,
  type AppThemeId,
} from "@/lib/themes";

export function ThemeSwitcher() {
  const [selectedTheme, setSelectedTheme] = useState<AppThemeId>("wealthwise");

  useEffect(() => {
    const initialTheme = getStoredTheme();
    setSelectedTheme(initialTheme);
    setStoredTheme(initialTheme);
  }, []);

  const onThemeChange = (value: string) => {
    if (!isThemeId(value)) {
      return;
    }
    setSelectedTheme(value);
    setStoredTheme(value);
  };

  return (
    <div className="ml-auto flex items-center gap-2">
      <Palette className="h-4 w-4 text-muted-foreground" />
      <select
        aria-label="Select app theme"
        value={selectedTheme}
        onChange={(event) => onThemeChange(event.target.value)}
        className="h-9 rounded-md border border-input bg-background px-2.5 text-xs text-foreground"
      >
        <optgroup label="Character Themes">
          {CHARACTER_THEMES.map((theme) => (
            <option key={theme.id} value={theme.id}>
              {theme.label}
            </option>
          ))}
        </optgroup>
        <optgroup label="Color Themes">
          {COLOR_THEMES.map((theme) => (
            <option key={theme.id} value={theme.id}>
              {theme.label}
            </option>
          ))}
        </optgroup>
      </select>
    </div>
  );
}
