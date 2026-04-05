# WealthWhiz — Where Every Penny Finds Purpose

## Design System

- **Background**: Soft beige (#F5F0EB, #FAF7F2) with warm white
- **Accents**: Warm browns (#8B7355, #6B5B45, #A0896C)
- **Cards**: White/cream with soft shadows and rounded corners (16px radius)
- **Typography**: Clean, modern — Inter font family
- **Animations**: Subtle fade-ins and smooth transitions via Tailwind

## Pages & Layout

### Sidebar Navigation

- Minimal sidebar with icon + label links: Dashboard, Expenses, Upload, Insights, Predictions, Suggestions
- Collapsible on mobile → bottom tab bar

### 1. Dashboard (Home)

- **Greeting card** with user name and today's date
- **Summary cards**: Total spent, Budget remaining, Savings rate — each in a soft cream card
- **Expense chart area**: Toggle between Daily / Weekly / Monthly views using Recharts (clean bar/line charts in brown tones)
- **Recent transactions list** (last 5 items with category icons)

### 2. Expenses List

- Filterable/searchable table of expenses
- Category pills: Food 🍔, Travel ✈️, Shopping 🛍️, Bills, Entertainment
- Each row: date, description, category, amount
- Sort by date/amount

### 3. Upload Section

- Drag-and-drop zone for receipts and payment screenshots
- Upload preview cards with thumbnail, filename, and status
- Mock processing indicator (no real backend — visual only)

### 4. Insights Section

- Spending behavior pattern cards:
  - "You spend 40% more on weekends"
  - "Food is your top category this month"
- Donut chart showing category breakdown
- Trend comparison (this month vs last month) as a simple bar chart

### 5. Monthly Prediction Card

- A featured card showing estimated next-month spending
- Breakdown by category with projected amounts
- Visual progress bars in warm brown tones

### 6. Smart Suggestions

- AI-styled advice cards with icons:
  - "Consider meal prepping to reduce food spend"
  - "Your subscription costs increased 15%"
- Each card: icon, title, description, action hint
- Styled as elegant recommendation tiles

## Technical Approach

- All data is mock/hardcoded (no backend)
- Recharts for charts (bar, line, donut)
- React Router for page navigation
- Fully responsive with Tailwind breakpoints
- Custom beige/brown color tokens in Tailwind config