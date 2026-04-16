import { ReactNode, useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useAdmin } from "@/hooks/useAdmin";

import TwinnyLogo from "@/assets/Twinny-logo.png";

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
  Calendar,
  X,
  ShieldCheck ,
  BarChart3   
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: ReactNode;
  fullBleed?: boolean;
  contentClassName?: string;
}

// interface NavItem {
//   name: string;
//   href: string;
//   icon: React.ComponentType<{ className?: string }>;
// }

// const navItems: NavItem[] = [
//   { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
//   { name: "Persona Builder", href: "/persona-builder", icon: Brain },
//   { name: "Chat with Twin", href: "/chat", icon: MessageSquare },
//   { name: "Email Drafts", href: "/email-drafts", icon: Mail },
//   { name: "Calendar", href: "/calendar", icon: Calendar },
//   { name: "Approval", href: "/approvals", icon: ShieldCheck  },
//   { name: "Analytics", href: "/analytics", icon: BarChart3 },
//   { name: "Settings", href: "/settings", icon: Settings },

// ];

const SidebarContent = ({
  onClose,
}: {
  onClose?: () => void;
}) => {
    const { isAdmin } = useAdmin();
    const navItems = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "Persona Builder", href: "/persona-builder", icon: Brain },
    { name: "Chat with Twin", href: "/chat", icon: MessageSquare },
    { name: "Email Drafts", href: "/email-drafts", icon: Mail },
    { name: "Calendar", href: "/calendar", icon: Calendar },
    { name: "Approval", href: "/approvals", icon: ShieldCheck },
    { name: "Analytics", href: "/analytics", icon: BarChart3 },
    { name: "Settings", href: "/settings", icon: Settings },
    ...(isAdmin ? [{ name: "Admin Panel", href: "/admin", icon: ShieldCheck }] : []),
  ];
  const [hoveredItem, setHoveredItem] = useState<string | null>(null);
  const location = useLocation();
  const { signOut } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex flex-col flex-1 px-4 py-6 lg:px-6 lg:py-8">
      {/* Logo */}
      {/* Logo */}
<motion.div
  initial={{ opacity: 0, y: -20 }}
  animate={{ opacity: 1, y: 0 }}
  transition={{ duration: 0.5, delay: 0.1 }}
  className="mb-8 lg:mb-12"
>
  <div className="flex items-center justify-between">
    <Link
      to="/"
      className="flex items-center gap-2 hover:opacity-80 transition-opacity"
    >
      <motion.img
        src={TwinnyLogo}
        alt="Twinny.ai Logo"
        className="h-9 sm:h-10 md:h-6 w-auto object-contain"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        whileHover={{ scale: 1.05 }}
      />
    </Link>

    {/* Close button - mobile only */}
    {onClose && (
      <button onClick={onClose} className="lg:hidden p-1 rounded-lg hover:bg-gray-100">
        <X className="h-5 w-5 text-[#003e34]" />
      </button>
    )}
  </div>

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
      <nav className="flex-1 space-y-1.5">
        {navItems.map((item, index) => {
          const isActive = location.pathname === item.href;
          const isHovered = hoveredItem === item.name;

          return (
            <motion.div
              key={item.name}
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.1 + index * 0.08, type: "spring", stiffness: 100 }}
              onHoverStart={() => setHoveredItem(item.name)}
              onHoverEnd={() => setHoveredItem(null)}
            >
              <Link
                to={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 group relative overflow-hidden",
                  isActive
                    ? "bg-gradient-to-r from-[#5FFFC1]/20 to-[#32FFA2]/20 text-[#003e34] border border-[#003e34]/10 shadow-sm"
                    : "text-[#003e34]/80 hover:text-[#003e34] hover:bg-[#003e34]/5 border border-transparent"
                )}
              >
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
                  className="relative flex-shrink-0"
                >
                  <item.icon className={cn("h-5 w-5", isActive ? "text-[#003e34]" : "text-[#003e34]/60 group-hover:text-[#003e34]")} />
                  {isActive && (
                    <motion.div
                      animate={{ scale: [1, 1.2, 1], rotate: [0, 10, 0] }}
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

      {/* Sign Out */}
      <motion.button
        whileHover={{ x: 5 }}
        whileTap={{ scale: 0.95 }}
        className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-[#003e34]/80 hover:text-[#003e34] hover:bg-[#003e34]/5 w-full group transition-all duration-300 mt-4"
        type="button"
        onClick={async () => {
          await signOut();
          navigate("/signin");
        }}
      >
        <motion.div whileHover={{ rotate: 180 }} transition={{ duration: 0.4 }}>
          <LogOut className="h-5 w-5 text-[#003e34]/60 group-hover:text-[#003e34]" />
        </motion.div>
        <span className="font-medium">Sign Out</span>
      </motion.button>
    </div>
  );
};

export const DashboardLayout = ({
  children,
  fullBleed = false,
  contentClassName,
}: DashboardLayoutProps) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Close sidebar on route change
  const location = useLocation();
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  // Prevent scroll when sidebar open
  useEffect(() => {
    document.body.style.overflow = sidebarOpen ? "hidden" : "auto";
    return () => { document.body.style.overflow = "auto"; };
  }, [sidebarOpen]);

  return (
    <div className="relative min-h-screen flex bg-gradient-to-br from-[#f8fdfb] to-[#e6f9f3] overflow-hidden">

      {/* Background Glow */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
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

      {/* ===== MOBILE SIDEBAR OVERLAY ===== */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSidebarOpen(false)}
              className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            />

            {/* Mobile Sidebar */}
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 w-72 bg-white/95 backdrop-blur-sm shadow-2xl lg:hidden flex flex-col"
            >
              <SidebarContent onClose={() => setSidebarOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* ===== DESKTOP SIDEBAR ===== */}
      <aside className="hidden lg:flex lg:flex-col lg:w-72 lg:fixed lg:inset-y-0 z-40">
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col flex-1 bg-white/90 backdrop-blur-sm border-r border-[#003e34]/10 shadow-lg shadow-[#003e34]/5"
        >
          <SidebarContent />
        </motion.div>
      </aside>

      {/* ===== MAIN CONTENT ===== */}
<div className="flex-1 lg:pl-72 flex flex-col min-h-screen w-0">

        {/* Header */}
        <header className="sticky top-0 z-30 h-14 sm:h-16 flex items-center px-4 sm:px-6 bg-white/90 backdrop-blur border-b border-[#003e34]/10">
          {/* Hamburger - mobile only */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden mr-3 p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
            type="button"
          >
            <Menu className="h-5 w-5 text-[#003e34]" />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              size="sm"
              className="bg-gradient-to-r from-[#5FFFC1] to-[#32FFA2] text-[#003e34] shadow-lg text-xs sm:text-sm"
            >
              <Zap className="mr-1.5 h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span className="hidden sm:inline">New Chat</span>
              <span className="sm:hidden">Chat</span>
            </Button>

            <motion.button
              animate={{ scale: [1, 1.15, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="relative p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
              type="button"
            >
              <Bell className="h-5 w-5 text-[#003e34]" />
              <span className="absolute top-1 right-1 h-2 w-2 bg-[#5FFFC1] rounded-full" />
            </motion.button>
          </div>
        </header>

        {/* Content */}
    {/* Content */}
<main className="flex-1 overflow-y-auto">
  <div className={cn(
    fullBleed ? "" : "p-3 sm:p-4 lg:p-6"
  )}>
    <div className={cn(
      "relative",
      fullBleed
        ? "bg-transparent"
        : "bg-white/95 rounded-2xl border border-[#003e34]/10 shadow-xl"
    )}>
      <div className={cn(
        fullBleed ? "p-0" : "p-4 sm:p-5 lg:p-6",
        contentClassName
      )}>
        {children}
      </div>
    </div>
  </div>
</main>
      </div>
    </div>
  );
};