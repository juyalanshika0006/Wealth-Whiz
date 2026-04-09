export const THEME_STORAGE_KEY = "wealthwise.theme";

export const CHARACTER_THEMES = [
  { id: "hello-kitty", label: "Hello Kitty" },
  { id: "spiderman", label: "Spiderman" },
  { id: "pokemon", label: "Pokemon" },
  { id: "capybara", label: "Capybara" },
  { id: "tropical", label: "Tropical" },
  { id: "shinchan", label: "Shinchan" },
  { id: "super-mario", label: "Super Mario" },
  { id: "marvel", label: "Marvel" },
  { id: "minions", label: "Minions" },
  { id: "batman", label: "Batman" },
] as const;

export const COLOR_THEMES = [
  { id: "wealthwise", label: "WealthWhiz Default" },
  { id: "mint-green", label: "Mint Green" },
  { id: "aqua-teal", label: "Aqua Teal" },
  { id: "midnight-navy", label: "Midnight Navy" },
  { id: "rose-gold", label: "Rose Gold" },
  { id: "ivory-beige", label: "Ivory Beige" },
  { id: "lavender-mist", label: "Lavender Mist" },
  { id: "coral-beach", label: "Coral Beach" },
  { id: "lemon-yellow", label: "Lemon Yellow" },
  { id: "coffee-brown", label: "Coffee Brown" },
] as const;

export const APP_THEMES = [...CHARACTER_THEMES, ...COLOR_THEMES] as const;

export type AppThemeId = (typeof APP_THEMES)[number]["id"];

export function isThemeId(value: string): value is AppThemeId {
  return APP_THEMES.some((theme) => theme.id === value);
}

export function applyTheme(themeId: AppThemeId): void {
  document.documentElement.setAttribute("data-theme", themeId);
}

export function getStoredTheme(): AppThemeId {
  const raw = localStorage.getItem(THEME_STORAGE_KEY);
  if (raw && isThemeId(raw)) {
    return raw;
  }
  return "wealthwise";
}

export function setStoredTheme(themeId: AppThemeId): void {
  localStorage.setItem(THEME_STORAGE_KEY, themeId);
  applyTheme(themeId);
}
