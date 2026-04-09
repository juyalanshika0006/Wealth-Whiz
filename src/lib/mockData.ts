export interface Expense {
  id: string;
  date: string;
  description: string;
  category: string;
  paymentMethod: "Cash" | "UPI";
  amount: number;
}

export const expenses: Expense[] = [
  { id: "1", date: "2026-04-05", description: "Whole Foods Market", category: "Food", paymentMethod: "UPI", amount: 87.45 },
  { id: "2", date: "2026-04-04", description: "Uber to Airport", category: "Travel", paymentMethod: "UPI", amount: 42.0 },
  { id: "3", date: "2026-04-04", description: "Amazon - Headphones", category: "Shopping", paymentMethod: "UPI", amount: 129.99 },
  { id: "4", date: "2026-04-03", description: "Netflix Subscription", category: "Entertainment", paymentMethod: "UPI", amount: 15.99 },
  { id: "5", date: "2026-04-03", description: "Electric Bill", category: "Bills", paymentMethod: "UPI", amount: 134.2 },
  { id: "6", date: "2026-04-02", description: "Starbucks Coffee", category: "Food", paymentMethod: "Cash", amount: 6.75 },
  { id: "7", date: "2026-04-02", description: "Gas Station", category: "Travel", paymentMethod: "Cash", amount: 55.0 },
  { id: "8", date: "2026-04-01", description: "Zara - Jacket", category: "Shopping", paymentMethod: "UPI", amount: 89.9 },
  { id: "9", date: "2026-04-01", description: "Spotify Premium", category: "Entertainment", paymentMethod: "UPI", amount: 9.99 },
  { id: "10", date: "2026-03-31", description: "Trader Joe's", category: "Food", paymentMethod: "UPI", amount: 62.3 },
  { id: "11", date: "2026-03-30", description: "Internet Bill", category: "Bills", paymentMethod: "UPI", amount: 79.99 },
  { id: "12", date: "2026-03-29", description: "Sushi Restaurant", category: "Food", paymentMethod: "Cash", amount: 48.5 },
  { id: "13", date: "2026-03-28", description: "Train Ticket", category: "Travel", paymentMethod: "UPI", amount: 32.0 },
  { id: "14", date: "2026-03-27", description: "Book Store", category: "Shopping", paymentMethod: "Cash", amount: 24.99 },
  { id: "15", date: "2026-03-26", description: "Movie Tickets", category: "Entertainment", paymentMethod: "Cash", amount: 28.0 },
];

export const categoryEmoji: Record<string, string> = {
  Food: "🍔",
  Travel: "✈️",
  Shopping: "🛍️",
  Bills: "📄",
  Entertainment: "🎬",
};

export const paymentMethodEmoji: Record<string, string> = {
  Cash: "💵",
  UPI: "📱",
};

export const categoryColors: Record<string, string> = {
  Food: "hsl(30, 25%, 45%)",
  Travel: "hsl(30, 25%, 35%)",
  Shopping: "hsl(30, 20%, 65%)",
  Bills: "hsl(25, 15%, 50%)",
  Entertainment: "hsl(35, 30%, 55%)",
};

export const dailyData = [
  { name: "Mon", amount: 45 },
  { name: "Tue", amount: 82 },
  { name: "Wed", amount: 35 },
  { name: "Thu", amount: 120 },
  { name: "Fri", amount: 95 },
  { name: "Sat", amount: 150 },
  { name: "Sun", amount: 68 },
];

export const weeklyData = [
  { name: "Week 1", amount: 420 },
  { name: "Week 2", amount: 380 },
  { name: "Week 3", amount: 510 },
  { name: "Week 4", amount: 340 },
];

export const monthlyData = [
  { name: "Jan", amount: 1800 },
  { name: "Feb", amount: 1650 },
  { name: "Mar", amount: 2100 },
  { name: "Apr", amount: 1420 },
];

export const categoryBreakdown = [
  { name: "Food", value: 35, fill: "hsl(30, 25%, 45%)" },
  { name: "Travel", value: 20, fill: "hsl(30, 25%, 35%)" },
  { name: "Shopping", value: 25, fill: "hsl(30, 20%, 65%)" },
  { name: "Bills", value: 12, fill: "hsl(25, 15%, 50%)" },
  { name: "Entertainment", value: 8, fill: "hsl(35, 30%, 55%)" },
];

export const predictions = [
  { category: "Food", current: 204, predicted: 230 },
  { category: "Travel", current: 129, predicted: 95 },
  { category: "Shopping", current: 244, predicted: 180 },
  { category: "Bills", current: 214, predicted: 220 },
  { category: "Entertainment", current: 54, predicted: 65 },
];

export const suggestions = [
  {
    id: 1,
    icon: "🥗",
    title: "Try meal prepping on Sundays",
    description: "You could save ~$120/month by preparing meals at home instead of eating out 4x/week.",
    action: "View meal prep tips",
  },
  {
    id: 2,
    icon: "📱",
    title: "Review your subscriptions",
    description: "Your subscription costs increased 15% this quarter. Consider consolidating streaming services.",
    action: "Audit subscriptions",
  },
  {
    id: 3,
    icon: "🚌",
    title: "Switch to public transit twice a week",
    description: "Taking the bus instead of rideshares on 2 days could save $160/month on travel.",
    action: "Compare routes",
  },
  {
    id: 4,
    icon: "💡",
    title: "Set up automatic savings",
    description: "Based on your income pattern, auto-transferring $200 on the 1st would be painless.",
    action: "Set up auto-save",
  },
  {
    id: 5,
    icon: "🛒",
    title: "Weekend spending alert",
    description: "You spend 40% more on weekends. Setting a weekend budget of $100 could help.",
    action: "Create weekend budget",
  },
];

export const insights = [
  { title: "Weekend Spender", description: "You spend 40% more on Saturdays and Sundays compared to weekdays.", icon: "📊" },
  { title: "Top Category", description: "Food is your #1 expense category this month at 35% of total spending.", icon: "🍕" },
  { title: "Improving Trend", description: "Your overall spending decreased 8% compared to last month. Keep it up!", icon: "📈" },
  { title: "Bill Consistency", description: "Your bills are stable month-over-month with less than 3% variance.", icon: "✅" },
];

export const comparisonData = [
  { name: "Food", thisMonth: 204, lastMonth: 245 },
  { name: "Travel", thisMonth: 129, lastMonth: 180 },
  { name: "Shopping", thisMonth: 244, lastMonth: 195 },
  { name: "Bills", thisMonth: 214, lastMonth: 210 },
  { name: "Fun", thisMonth: 54, lastMonth: 72 },
];
