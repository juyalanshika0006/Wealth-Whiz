import {
  LayoutDashboard,
  List,
  Upload,
  BarChart3,
  TrendingUp,
  Lightbulb,
  Settings,
  LogOut,
} from "lucide-react";
import { motion } from "framer-motion";
import { NavLink } from "@/components/NavLink";
import { useLocation, useNavigate } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "@/components/ui/sidebar";
import { clearOnboardingProfile } from "@/lib/onboarding";

const items = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard },
  { title: "Expenses", url: "/expenses", icon: List },
  { title: "Upload", url: "/upload", icon: Upload },
  { title: "Insights", url: "/insights", icon: BarChart3 },
  { title: "Predictions", url: "/predictions", icon: TrendingUp },
  { title: "Suggestions", url: "/suggestions", icon: Lightbulb },
  { title: "Settings", url: "/settings", icon: Settings },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const collapsed = state === "collapsed";
  const location = useLocation();
  const navigate = useNavigate();

  return (
    <Sidebar collapsible="icon" className="border-r border-border">
      <SidebarContent className="pt-6">
        <div className="px-4 pb-6 transition-all duration-300">
          <div className="mb-3 flex items-center justify-center">
            <img
              src="/wealthwhiz-logo.png"
              alt="WealthWhiz logo"
              className={collapsed ? "h-8 w-8 rounded-full object-cover" : "h-14 w-14 rounded-full object-cover"}
            />
          </div>
          {!collapsed && (
            <h1 className="text-xl font-bold text-foreground tracking-tight animate-fade-in">
              WealthWhiz
            </h1>
          )}
          {collapsed && (
            <span className="text-xl font-bold text-foreground animate-fade-in">W</span>
          )}
        </div>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive =
                  item.url === "/"
                    ? location.pathname === "/"
                    : location.pathname.startsWith(item.url);
                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton asChild isActive={isActive} className="transition-all duration-200">
                      <NavLink
                        to={item.url}
                        end={item.url === "/"}
                        className="group relative hover:bg-accent/60"
                        activeClassName="bg-accent text-foreground font-medium"
                      >
                        {isActive && (
                          <motion.span
                            layoutId="active-sidebar-pill"
                            className="absolute inset-0 rounded-md bg-accent/80"
                            transition={{ type: "spring", stiffness: 420, damping: 30 }}
                          />
                        )}
                        {isActive && (
                          <motion.span
                            layoutId="active-sidebar-indicator"
                            className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-primary"
                            transition={{ type: "spring", stiffness: 420, damping: 30 }}
                          />
                        )}
                        <item.icon className="mr-2 h-4 w-4 transition-transform duration-200 group-hover:scale-105" />
                        {!collapsed && <span className="relative z-10">{item.title}</span>}
                      </NavLink>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              className="transition-all duration-200 text-destructive hover:text-destructive"
              onClick={() => {
                clearOnboardingProfile();
                navigate("/onboarding", { replace: true });
              }}
            >
              <LogOut className="mr-2 h-4 w-4" />
              {!collapsed && <span>Sign out</span>}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
