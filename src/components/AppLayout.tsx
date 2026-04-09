import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/AppSidebar";
import { Outlet } from "react-router-dom";
import { ThemeSwitcher } from "@/components/ThemeSwitcher";
import { motion } from "framer-motion";
import { ThemeDecorations } from "@/components/ThemeDecorations";

export function AppLayout() {
  return (
    <SidebarProvider>
      <div className="relative min-h-screen flex w-full overflow-hidden bg-gradient-to-b from-background to-background/95">
        <ThemeDecorations />
        <motion.div
          className="pointer-events-none absolute -top-16 -right-20 h-64 w-64 rounded-full bg-primary/15 blur-3xl"
          animate={{ x: [0, -16, 0], y: [0, 10, 0], opacity: [0.5, 0.85, 0.5] }}
          transition={{ duration: 14, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div
          className="pointer-events-none absolute bottom-0 left-1/4 h-72 w-72 rounded-full bg-accent/25 blur-3xl"
          animate={{ x: [0, 20, 0], y: [0, -8, 0], opacity: [0.45, 0.8, 0.45] }}
          transition={{ duration: 16, repeat: Infinity, ease: "easeInOut" }}
        />
        <AppSidebar />
        <div className="relative z-10 flex-1 flex flex-col min-w-0">
          <header className="h-14 flex items-center border-b border-border px-3 sm:px-4 bg-card/65 backdrop-blur-md sticky top-0 z-10 transition-colors">
            <SidebarTrigger className="text-muted-foreground hover:text-foreground" />
            <span className="ml-3 text-sm text-muted-foreground font-medium md:hidden">
              WealthWhiz
            </span>
            <ThemeSwitcher />
          </header>
          <main className="flex-1 overflow-auto">
            <div className="mx-auto w-full max-w-[1400px] px-3 py-4 sm:px-4 md:px-6 md:py-6 lg:px-8 lg:py-8">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
