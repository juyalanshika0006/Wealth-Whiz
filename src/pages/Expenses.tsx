import { FormEvent, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Search, ArrowUpDown } from "lucide-react";
import { categoryEmoji, paymentMethodEmoji, type Expense } from "@/lib/mockData";
import { useExpenses } from "@/lib/expensesStore";
import { usePageReady } from "@/hooks/usePageReady";
import { PageSkeleton } from "@/components/ui/page-skeleton";

const DEFAULT_CATEGORIES = ["Food", "Travel", "Shopping", "Bills", "Entertainment"];
const PAYMENT_METHODS: Expense["paymentMethod"][] = ["Cash", "UPI"];

export default function Expenses() {
  const isReady = usePageReady();
  const { expenseList, addExpense } = useExpenses();
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeMethod, setActiveMethod] = useState<"All" | Expense["paymentMethod"]>("All");
  const [sortBy, setSortBy] = useState<"date" | "amount">("date");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("desc");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [categoryType, setCategoryType] = useState<"default" | "custom">("default");
  const [selectedCategory, setSelectedCategory] = useState(DEFAULT_CATEGORIES[0]);
  const [customCategory, setCustomCategory] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<Expense["paymentMethod"]>("Cash");
  const [formError, setFormError] = useState("");

  const categories = useMemo(() => {
    const set = new Set<string>(DEFAULT_CATEGORIES);
    for (const entry of expenseList) {
      set.add(entry.category);
    }
    return ["All", ...Array.from(set)];
  }, [expenseList]);

  const filtered = useMemo(() => {
    let list = [...expenseList];
    if (activeCategory !== "All") {
      list = list.filter((e) => e.category === activeCategory);
    }
    if (activeMethod !== "All") {
      list = list.filter((e) => e.paymentMethod === activeMethod);
    }
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(
        (e) =>
          e.description.toLowerCase().includes(q) ||
          e.category.toLowerCase().includes(q) ||
          e.paymentMethod.toLowerCase().includes(q),
      );
    }
    list.sort((a, b) => {
      const mul = sortDir === "asc" ? 1 : -1;
      if (sortBy === "date") return mul * a.date.localeCompare(b.date);
      return mul * (a.amount - b.amount);
    });
    return list;
  }, [search, activeCategory, activeMethod, sortBy, sortDir, expenseList]);

  const toggleSort = (field: "date" | "amount") => {
    if (sortBy === field) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortBy(field);
      setSortDir("desc");
    }
  };

  const handleAddExpense = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");

    const normalizedDescription = description.trim();
    const parsedAmount = Number(amount);
    const resolvedCategory =
      categoryType === "custom" ? customCategory.trim() : selectedCategory;

    if (!normalizedDescription) {
      setFormError("Please enter a description.");
      return;
    }
    if (!date) {
      setFormError("Please choose a date.");
      return;
    }
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setFormError("Please enter a valid amount.");
      return;
    }
    if (!resolvedCategory) {
      setFormError("Please enter or select a category.");
      return;
    }

    const newExpense: Expense = {
      id: crypto.randomUUID(),
      date,
      description: normalizedDescription,
      category: resolvedCategory,
      paymentMethod,
      amount: parsedAmount,
    };

    addExpense(newExpense);
    setDescription("");
    setAmount("");
    setCustomCategory("");
    setCategoryType("default");
    setSelectedCategory(DEFAULT_CATEGORIES[0]);
    setPaymentMethod("Cash");
  };

  if (!isReady) {
    return <PageSkeleton />;
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-2xl font-bold text-foreground">Expenses</h1>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Add Expense</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAddExpense} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <Input
                placeholder="Description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
              <Input
                type="number"
                min={0}
                step="0.01"
                placeholder="Amount"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
              />
              <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
              <select
                className="h-10 rounded-md border border-input bg-background px-3 text-sm"
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value as Expense["paymentMethod"])}
              >
                {PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {paymentMethodEmoji[method]} {method}
                  </option>
                ))}
              </select>
              <div className="md:col-span-2 flex gap-2">
                <Button
                  type="button"
                  variant={categoryType === "default" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCategoryType("default")}
                >
                  Default category
                </Button>
                <Button
                  type="button"
                  variant={categoryType === "custom" ? "default" : "outline"}
                  size="sm"
                  onClick={() => setCategoryType("custom")}
                >
                  Custom category
                </Button>
              </div>
              {categoryType === "default" ? (
                <select
                  className="md:col-span-2 h-10 rounded-md border border-input bg-background px-3 text-sm"
                  value={selectedCategory}
                  onChange={(event) => setSelectedCategory(event.target.value)}
                >
                  {DEFAULT_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {categoryEmoji[category]} {category}
                    </option>
                  ))}
                </select>
              ) : (
                <Input
                  className="md:col-span-2"
                  placeholder="Enter custom category (e.g. Pet Care)"
                  value={customCategory}
                  onChange={(event) => setCustomCategory(event.target.value)}
                />
              )}
            </div>
            {formError ? <p className="text-sm text-destructive">{formError}</p> : null}
            <Button type="submit" className="animate-fade-in">Add expense</Button>
          </form>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search expenses..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-card"
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={activeCategory === cat ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveCategory(cat)}
              className="text-xs"
            >
              {cat !== "All" && (categoryEmoji[cat] || "🏷️")} {cat}
            </Button>
          ))}
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {(["All", ...PAYMENT_METHODS] as const).map((method) => (
            <Button
              key={method}
              variant={activeMethod === method ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveMethod(method)}
              className="text-xs"
            >
              {method !== "All" && paymentMethodEmoji[method]} {method}
            </Button>
          ))}
        </div>
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead
                  className="cursor-pointer select-none"
                  onClick={() => toggleSort("date")}
                >
                  <span className="flex items-center gap-1">
                    Date <ArrowUpDown className="h-3 w-3" />
                  </span>
                </TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Payment</TableHead>
                <TableHead
                  className="text-right cursor-pointer select-none"
                  onClick={() => toggleSort("amount")}
                >
                  <span className="flex items-center justify-end gap-1">
                    Amount <ArrowUpDown className="h-3 w-3" />
                  </span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <AnimatePresence initial={false}>
                {filtered.map((expense) => (
                  <motion.tr
                    key={expense.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.22, ease: "easeOut" }}
                    className="border-b transition-colors hover:bg-muted/40"
                  >
                    <TableCell className="text-sm text-muted-foreground">
                      {expense.date}
                    </TableCell>
                    <TableCell className="font-medium text-foreground">
                      {expense.description}
                    </TableCell>
                    <TableCell>
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent text-xs font-medium text-accent-foreground">
                        {categoryEmoji[expense.category] || "🏷️"} {expense.category}
                      </span>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {paymentMethodEmoji[expense.paymentMethod]} {expense.paymentMethod}
                    </TableCell>
                    <TableCell className="text-right font-semibold text-foreground">
                      ₹{expense.amount.toFixed(0)}
                    </TableCell>
                  </motion.tr>
                ))}
              </AnimatePresence>
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                    No expenses found.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
