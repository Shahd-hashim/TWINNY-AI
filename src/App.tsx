import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HashRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./hooks/useAuth";
import Index from "./pages/Index";
import About from "./pages/About";
import SignIn from "./pages/SignIn";
import SignUp from "./pages/SignUp";
import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import Approvals from "./pages/Approvals";
import PersonaBuilder from "./pages/PersonaBuilder";
import EmailDrafts from "./pages/EmailDrafts";
import EmailCallback from "./pages/EmailCallback";
import Settings from "./pages/Settings";
import NotFound from "./pages/NotFound";
import CalendarPage from "./pages/CalendarPage";
import Analytics from "@/pages/Analytics";
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <HashRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/about" element={<About />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/chat" element={<Chat />} />
            <Route path="/approvals" element={<Approvals />} />
            <Route path="/persona-builder" element={<PersonaBuilder />} />
            <Route path="/email-drafts" element={<EmailDrafts />} />
            <Route path="/oauth/callback" element={<EmailCallback />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="*" element={<NotFound />} />
            <Route path="/calendar" element={<CalendarPage/>} />
            <Route path="/analytics" element={<Analytics />} />


          </Routes>
        </HashRouter>
      </TooltipProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
