import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  MessageSquare,
  Mail,
  Brain,
  Settings,
  LogOut,
  Menu,
  Bell,
  Sparkles,
  Zap,
  ChevronRight,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: ReactNode;
  fullBleed?: boolean; // ✅ NEW
  contentClassName?: string; // ✅ optional
}

interface NavItem {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
}

const navItems: NavItem[] = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Persona Builder", href: "/persona-builder", icon: Brain },
  { name: "Chat with Twin", href: "/chat", icon: MessageSquare },
  { name: "Email Drafts", href: "/email-drafts", icon: Mail },
  { name: "Settings", href: "/settings", icon: Settings },
];

export const DashboardLayout = ({
  children,
  fullBleed = false,
  contentClassName,
}: DashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const location = useLocation();

  useEffect(() => setMounted(true), []);

  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "auto";
  }, [sidebarOpen]);

  return (
    <div className="relative min-h-screen flex bg-gradient-to-br from-[#f8fdfb] to-[#e6f9f3] overflow-hidden">
      {/* BACKGROUND GLOW */}
      <div className="fixed inset-0 -z-10">
        <motion.div
          animate={{ x: [0, 40, 0], y: [0, 20, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: "linear" }}
          className="absolute top-1/4 right-1/4 w-96 h-96 bg-gradient-to-r from-[#5FFFC1]/20 to-[#32FFA2]/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{ x: [0, -30, 0], y: [0, -20, 0] }}
          transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
          className="absolute bottom-1/4 left-1/4 w-80 h-80 bg-gradient-to-r from-[#99FF00]/10 to-[#5FFFC1]/20 rounded-full blur-3xl"
        />
      </div>

      {/* SIDEBAR DESKTOP */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 z-40">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col flex-1 px-6 py-8 bg-white/90 backdrop-blur-sm border-r border-[#003e34]/10 shadow-lg shadow-[#003e34]/5"
        >
          {/* Logo */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="mb-12"
          >
            <Link
              to="/"
              className={`flex items-center gap-2 hover:opacity-80 transition-opacity ${
                mounted ? "animate-drop-down stagger-1" : "opacity-0"
              }`}
            >
              <div className="flex items-center gap-2">
                <motion.div
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.2 }}
                  className="grid grid-cols-3 gap-0.5"
                >
                  {[
                    "#003e34",
                    "#003e34",
                    "#003e34",
                    "#ffffffff",
                    "#003e34",
                    "transparent",
                  ].map((color, index) => (
                    <motion.div
                      key={index}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.1 + index * 0.1 }}
                      className="w-3.5 h-3.5"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </motion.div>
                <motion.span
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.7 }}
                  className="text-2xl font-bold text-[#003e34] tracking-tight -ml-4 mt-4 font-[Inter]"
                >
                  winnify
                </motion.span>
              </div>
            </Link>

            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
              className="text-sm text-[#003e34]/60 ml-10 mt-1"
            >
              AI-Powered Assistant
            </motion.p>
          </motion.div>

          {/* Navigation */}
          <nav className="flex-1 space-y-2">
            {navItems.map((item, index) => {
              const isActive = location.pathname === item.href;
              const isHovered = hoveredItem === item.name;

              return (
                <motion.div
                  key={item.name}
                  initial={{ x: -30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{
                    duration: 0.4,
                    delay: 0.4 + index * 0.08,
                    type: "spring",
                    stiffness: 100,
                  }}
                  onHoverStart={() => setHoveredItem(item.name)}
                  onHoverEnd={() => setHoveredItem(null)}
                  className="relative"
                >
                  <Link
                    to={item.href}
                    className={cn(
                      "flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300 group relative overflow-hidden",
                      isActive
                        ? "bg-gradient-to-r from-[#5FFFC1]/20 to-[#32FFA2]/20 text-[#003e34] border border-[#003e34]/10 shadow-sm"
                        : "text-[#003e34]/80 hover:text-[#003e34] hover:bg-[#003e34]/5 border border-transparent"
                    )}
                  >
                    {isActive && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute inset-0 bg-gradient-to-r from-[#5FFFC1]/10 to-[#32FFA2]/10"
                      />
                    )}

                    {isActive && (
                      <motion.div
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.3 }}
                        className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-[#5FFFC1] to-[#32FFA2] rounded-r-full"
                      />
                    )}

                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      transition={{ duration: 0.2 }}
                      className="relative"
                    >
                      <item.icon
                        className={cn(
                          "h-5 w-5",
                          isActive
                            ? "text-[#003e34]"
                            : "text-[#003e34]/60 group-hover:text-[#003e34]"
                        )}
                      />

                      {isActive && (
                        <motion.div
                          animate={{
                            scale: [1, 1.2, 1],
                            rotate: [0, 10, 0],
                          }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="absolute -top-1 -right-1"
                        >
                          <Sparkles className="h-3 w-3 text-[#5FFFC1]" />
                        </motion.div>
                      )}
                    </motion.div>

                    <span className="font-medium relative z-10">{item.name}</span>

                    {!isActive && isHovered && (
                      <motion.div
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="ml-auto"
                      >
                        <ChevronRight className="h-4 w-4 text-[#003e34]/40" />
                      </motion.div>
                    )}
                  </Link>
                </motion.div>
              );
            })}
          </nav>

          {/* Sign out */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.1 }}
            className="mt-6"
          >
            <motion.button
              whileHover={{ x: 5 }}
              whileTap={{ scale: 0.95 }}
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-[#003e34]/80 hover:text-[#003e34] hover:bg-[#003e34]/5 w-full group transition-all duration-300"
              type="button"
            >
              <motion.div whileHover={{ rotate: 180 }} transition={{ duration: 0.4 }}>
                <LogOut className="h-5 w-5 text-[#003e34]/60 group-hover:text-[#003e34]" />
              </motion.div>
              <span className="font-medium">Sign Out</span>
            </motion.button>
          </motion.div>
        </motion.div>
      </aside>

      {/* MAIN */}
      <div className="flex-1 lg:pl-72 flex flex-col h-screen">
        {/* TOP HEADER */}
        <header className="sticky top-0 z-30 h-16 sm:h-20 flex items-center px-4 sm:px-6 bg-white/90 backdrop-blur border-b border-[#003e34]/10">
          <button onClick={() => setSidebarOpen(true)} className="lg:hidden mr-2" type="button">
            <Menu />
          </button>

          <div className="flex-1" />

          <Button className="bg-gradient-to-r from-[#5FFFC1] to-[#32FFA2] text-[#003e34] shadow-lg">
            <Zap className="mr-2 h-4 w-4" />
            New Chat
          </Button>

          <motion.button
            animate={{ scale: [1, 1.15, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="ml-3 relative"
            type="button"
          >
            <Bell />
            <span className="absolute top-0 right-0 h-2 w-2 bg-[#5FFFC1] rounded-full" />
          </motion.button>
        </header>

        {/* CONTENT */}
        <main className={cn("flex-1 overflow-hidden", fullBleed ? "p-0" : "p-4 sm:p-6 lg:p-10")}>
          <div
            className={cn(
              "relative h-full flex overflow-hidden",
              fullBleed
                ? "bg-transparent"
                : "max-h-[calc(100vh-7.5rem)] bg-white/95 rounded-2xl border border-[#003e34]/10 shadow-xl"
            )}
          >
            {!fullBleed && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white/90 to-transparent z-10" />
            )}

            <div
              className={cn(
                "flex-1 overflow-y-auto relative z-0",
                fullBleed ? "p-0" : "p-6",
                contentClassName
              )}
            >
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
