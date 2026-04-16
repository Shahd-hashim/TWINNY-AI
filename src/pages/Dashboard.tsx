import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { motion } from "framer-motion";
import { useAuth } from "@/hooks/useAuth";

import {
  Brain,
  MessageSquare,
  CheckCircle2,
  Mail,
  Clock,
  Sparkles,
  ArrowRight,
  TrendingUp,
  TrendingDown,
} from "lucide-react";

import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

interface Stats {
  messagesCount: number;
  pendingApprovals: number;
  emailDrafts: number;
  personaAccuracy: number; // مش موجودة في جدول persona_profiles عندك، فهتفضل 0 (أو احسبيها لاحقًا)
}

interface PersonaProfile {
  tone_level: number;
  formality_score: number;
  risk_tolerance: number;
  positivity: number;
  analysis_complete: boolean;
}

type ActivityType = "email_draft" | "approval";

interface ActivityItem {
  type: ActivityType;
  title: string;
  description: string;
  time: string;
  created_at: string;
}

const DEFAULT_PERSONA: PersonaProfile = {
  tone_level: 65,
  formality_score: 45,
  risk_tolerance: 35,
  positivity: 70,
  analysis_complete: false,
};

const timeAgo = (dateString: string) => {
  const d = new Date(dateString);
  const diff = Date.now() - d.getTime();

  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hours ago`;

  const days = Math.floor(hours / 24);
  return `${days} days ago`;
};

const mapDraftTitle = (status?: string | null) => {
  const s = (status || "").toLowerCase();
  if (s.includes("complete") || s.includes("completed") || s.includes("done")) return "Draft completed";
  if (s.includes("pending")) return "Draft pending";
  return "Draft updated";
};

const mapApprovalTitle = (status?: string | null) => {
  const s = (status || "").toLowerCase();
  if (s === "pending") return "Task suggestion";
  if (s.includes("approved")) return "Task approved";
  if (s.includes("rejected")) return "Task rejected";
  return "Task updated";
};

const Dashboard = () => {
  const { user } = useAuth();
  const [displayName, setDisplayName] = useState("User");
const userName = displayName;


  const [stats, setStats] = useState<Stats>({
    messagesCount: 0,
    pendingApprovals: 0,
    emailDrafts: 0,
    personaAccuracy: 0,
  });

  const [persona, setPersona] = useState<PersonaProfile>(DEFAULT_PERSONA);
  const [loading, setLoading] = useState(true);

  const [recentActivity, setRecentActivity] = useState<ActivityItem[]>([]);

  const getToneLabel = (value: number) =>
    value > 60 ? "Friendly" : value > 40 ? "Balanced" : "Direct";

  const getFormalityLabel = (value: number) =>
    value > 60 ? "Professional" : value > 40 ? "Semi-formal" : "Casual";

  const getRiskLabel = (value: number) =>
    value > 60 ? "Bold" : value > 40 ? "Moderate" : "Cautious";

  const getPositivityLabel = (value: number) =>
    value > 60 ? "High" : value > 40 ? "Balanced" : "Pragmatic";

  useEffect(() => {
    if (!user?.id) return;

    let isMounted = true;

    const safeCount = (c: number | null | undefined) =>
      typeof c === "number" ? c : 0;

    const fetchDashboardData = async () => {
      try {
        setLoading(true);

const [
  messagesRes,
  draftsCountRes,
  approvalsCountRes,
  personaRes,
  latestDraftsRes,
  latestApprovalsRes,
  profileRes,
] = await Promise.all([
  supabase.from("chat_messages").select("id", { count: "exact", head: true }).eq("user_id", user.id),

  supabase.from("email_drafts").select("id", { count: "exact", head: true }).eq("user_id", user.id),

  supabase.from("approvals").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "pending"),

  supabase
    .from("persona_profiles")
    .select("tone_level, formality_score, risk_tolerance, positivity, analysis_complete")
    .eq("user_id", user.id)
    .maybeSingle(),

  supabase
    .from("email_drafts")
    .select("id, original_subject, original_sender, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(4),

  supabase
    .from("approvals")
    .select("id, title, description, status, created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(4),

  supabase
    .from("profiles")
    .select("full_name")
    .eq("user_id", user.id)
    .maybeSingle(),
]);



        if (!isMounted) return;

        setStats({
          messagesCount: safeCount(messagesRes.count),
          emailDrafts: safeCount(draftsCountRes.count),
          pendingApprovals: safeCount(approvalsCountRes.count),
          personaAccuracy: 0,
        });

        const personaData = personaRes.data;
        if (personaData) {
          setPersona({
            tone_level: personaData.tone_level ?? DEFAULT_PERSONA.tone_level,
            formality_score: personaData.formality_score ?? DEFAULT_PERSONA.formality_score,
            risk_tolerance: personaData.risk_tolerance ?? DEFAULT_PERSONA.risk_tolerance,
            positivity: personaData.positivity ?? DEFAULT_PERSONA.positivity,
            analysis_complete: !!personaData.analysis_complete,
          });
        } else {
          setPersona(DEFAULT_PERSONA);
        }

        // ✅ build recent activity
        const drafts = (latestDraftsRes.data ?? [])
          .filter((d: any) => d?.created_at)
          .map((d: any): ActivityItem => ({
            type: "email_draft",
            title: mapDraftTitle(d.status),
            description:
              d.original_subject ||
              (d.original_sender ? `Email from ${d.original_sender}` : "Email draft"),
            created_at: d.created_at,
            time: timeAgo(d.created_at),
          }));

        const approvals = (latestApprovalsRes.data ?? [])
          .filter((a: any) => a?.created_at)
          .map((a: any): ActivityItem => ({
            type: "approval",
            title: mapApprovalTitle(a.status),
            description: a.description || a.title || "Approval item",
            created_at: a.created_at,
            time: timeAgo(a.created_at),
          }));
          
const nameFromDb = profileRes.data?.full_name?.trim();
const nameFromMeta = user?.user_metadata?.full_name?.trim();
setDisplayName(nameFromDb || nameFromMeta || "User");



        const combined = [...drafts, ...approvals]
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .slice(0, 5);

        setRecentActivity(combined);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchDashboardData();

    // ✅ realtime (debounced)
    let timer: any = null;
    const scheduleRefresh = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => fetchDashboardData(), 350);
    };

    const channel = supabase
      .channel("dashboard-live")
      .on(
  "postgres_changes",
  { event: "*", schema: "public", table: "profiles", filter: `user_id=eq.${user.id}` },
  scheduleRefresh
)

      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "chat_messages", filter: `user_id=eq.${user.id}` },
        scheduleRefresh
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "email_drafts", filter: `user_id=eq.${user.id}` },
        scheduleRefresh
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "approvals", filter: `user_id=eq.${user.id}` },
        scheduleRefresh
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "persona_profiles", filter: `user_id=eq.${user.id}` },
        scheduleRefresh
      )
      .subscribe();

    return () => {
      isMounted = false;
      if (timer) clearTimeout(timer);
      supabase.removeChannel(channel);
    };
  }, [user?.id]);

  const statsData = useMemo(() => {
    return [
      {
        label: "Messages Exchanged",
        value: loading ? "…" : stats.messagesCount.toString(),
        change: "All time",
        icon: MessageSquare,
        trend: "up",
        trendValue: stats.messagesCount > 0 ? "+12%" : undefined,
      },
      {
        label: "Pending Approvals",
        value: loading ? "…" : stats.pendingApprovals.toString(),
        change: stats.pendingApprovals > 0 ? "New" : "None",
        icon: CheckCircle2,
        trend: "neutral",
        emptyMessage: "No pending approvals - you're all caught up! ✓",
      },
      {
        label: "Email Drafts",
        value: loading ? "…" : stats.emailDrafts.toString(),
        change: "Total",
        icon: Mail,
        trend: "neutral",
        emptyMessage: "No drafts yet - start creating!",
      },
      {
        label: "Persona Status",
        value: persona?.analysis_complete ? "Active" : "Setup",
        change: persona?.analysis_complete ? "Ready" : "Needed",
        icon: Brain,
        trend: "up",
      },
    ] as const;
  }, [stats, persona, loading]);

  const suggestions = [
    {
      title: "Chat with your twin",
      description: "Start a conversation to get personalized assistance",
      priority: "high",
      icon: MessageSquare,
    },
    {
      title: "Review email drafts",
      description: "Check AI-generated drafts for approval",
      priority: "medium",
      icon: Mail,
    },
    {
      title: "Update persona settings",
      description: "Add more samples to improve accuracy",
      priority: "low",
      icon: Brain,
    },
  ];

  return (
    <DashboardLayout>
      <div className="min-h-screen relative overflow-hidden ">
        <div className="fixed inset-0 -z-10" />

        <motion.div
          animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.15, 0.1] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="fixed top-20 right-20 w-64 h-64 bg-[#5FFFC1] rounded-full mix-blend-multiply filter blur-3xl -z-10 pointer-events-none"
        />
        <motion.div
          animate={{ scale: [1, 1.2, 1], opacity: [0.05, 0.1, 0.05] }}
          transition={{ duration: 10, repeat: Infinity, delay: 1 }}
          className="fixed bottom-20 left-20 w-64 h-64 bg-[#004737] rounded-full mix-blend-multiply filter blur-3xl -z-10 pointer-events-none"
        />

        <div className="p-8 max-w-7xl mx-auto space-y-8">
          {/* Header */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <h1 className="font-display text-3xl font-bold mb-2 text-[#004737]">
              Welcome back, {userName}
            </h1>
            <p className="text-gray-700">Here's what your twin has been up to.</p>
          </motion.div>

          {/* Stats Grid */}
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.1 } } }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {statsData.map((stat, index) => (
              <motion.div
                key={stat.label}
                variants={{
                  hidden: { opacity: 0, y: 20 },
                  visible: { opacity: 1, y: 0 },
                }}
                whileHover={{ y: -4, boxShadow: "0 20px 40px rgba(95, 255, 193, 0.15)" }}
                transition={{ duration: 0.3 }}
                className="bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-[#5FFFC1] p-5 rounded-2xl shadow-md transition-all duration-300 group cursor-pointer"
              >
                <div className="flex items-start justify-between mb-3">
                  <motion.div
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    transition={{ duration: 0.3 }}
                    className="w-10 h-10 rounded-xl bg-[#004737]/10 flex items-center justify-center group-hover:bg-[#5FFFC1]/20 transition-colors"
                  >
                    <stat.icon className="h-5 w-5 text-[#004737] group-hover:text-[#5FFFC1] transition-colors" />
                  </motion.div>

                  <div className="flex items-center gap-1">
                    {stat.trend === "up" && stat.trendValue && (
                      <>
                        <TrendingUp className="h-3 w-3 text-green-500" />
                        <span className="text-xs text-green-500">{stat.trendValue}</span>
                      </>
                    )}
                    {stat.trend === "down" && <TrendingDown className="h-3 w-3 text-red-500" />}
                  </div>
                </div>

                <motion.div
                  initial={{ scale: 0.8 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: index * 0.1 + 0.2 }}
                  className="font-display text-2xl font-bold mb-1 text-[#004737]"
                >
                  {stat.value}
                </motion.div>

                <div className="text-sm text-gray-600">{stat.label}</div>

                {stat.value === "0" && (stat as any).emptyMessage && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-2 text-xs text-gray-500 italic"
                  >
                    {(stat as any).emptyMessage}
                  </motion.div>
                )}
              </motion.div>
            ))}
          </motion.div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Twin Status Card */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.5 }}
              className="lg:col-span-2 bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-[#5FFFC1] p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center gap-4 mb-6">
                <motion.div
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#004737] to-[#5FFFC1] flex items-center justify-center shadow-lg"
                >
                  <Sparkles className="h-8 w-8 text-white" />
                </motion.div>

                <div>
                  <h3 className="font-display text-xl font-semibold text-[#004737]">Your Digital Twin</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <motion.span
                      animate={{ scale: [1, 1.2, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-2 h-2 rounded-full bg-[#5FFFC1]"
                    />
                    <span className="text-sm text-gray-700">
                      {persona.analysis_complete ? "Active and learning" : "Needs setup"}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                {[
                  { label: getToneLabel(persona.tone_level), sublabel: "Tone", value: persona.tone_level },
                  { label: getFormalityLabel(persona.formality_score), sublabel: "Style", value: persona.formality_score },
                  { label: getRiskLabel(persona.risk_tolerance), sublabel: "Risk Level", value: persona.risk_tolerance },
                  { label: getPositivityLabel(persona.positivity), sublabel: "Positivity", value: persona.positivity },
                ].map((trait, index) => (
                  <motion.div
                    key={trait.sublabel}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                    whileHover={{ scale: 1.05 }}
                    className="text-center p-3 rounded-xl bg-gray-100/80 hover:bg-[#5FFFC1]/10 transition-colors cursor-pointer relative overflow-hidden"
                  >
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${trait.value}%` }}
                      transition={{ duration: 1, delay: 0.8 + index * 0.1 }}
                      className="absolute bottom-0 left-0 h-1 bg-gradient-to-r from-[#004737] to-[#5FFFC1]"
                    />
                    <div className="text-lg font-semibold text-[#004737]">{trait.label}</div>
                    <div className="text-xs text-gray-600">{trait.sublabel}</div>
                  </motion.div>
                ))}
              </div>

              <Link to={persona.analysis_complete ? "/chat" : "/persona-builder"}>
                <Button className="w-full bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold py-3 px-6 rounded-xl transition-all duration-300 flex items-center justify-center gap-2 group">
                  {persona.analysis_complete ? "Chat with Your Twin" : "Complete Persona Setup"}
                  <motion.div animate={{ x: [0, 5, 0] }} transition={{ duration: 1.5, repeat: Infinity }}>
                    <ArrowRight className="h-4 w-4" />
                  </motion.div>
                </Button>
              </Link>
            </motion.div>

            {/* Suggestions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.6 }}
              className="bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-[#5FFFC1] p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300"
            >
              <h3 className="font-display text-lg font-semibold mb-4 text-[#004737]">Suggestions</h3>
              <div className="space-y-3">
                {suggestions.map((suggestion, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.7 + index * 0.1 }}
                    whileHover={{ x: 4, backgroundColor: "rgba(95, 255, 193, 0.1)" }}
                    className="p-3 rounded-xl bg-gray-100/80 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-3">
                      <motion.div
                        whileHover={{ rotate: 360 }}
                        transition={{ duration: 0.5 }}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                          suggestion.priority === "high"
                            ? "bg-red-500/10 text-red-500"
                            : suggestion.priority === "medium"
                            ? "bg-yellow-500/10 text-yellow-500"
                            : "bg-[#5FFFC1]/20 text-[#004737]"
                        }`}
                      >
                        <suggestion.icon className="h-4 w-4" />
                      </motion.div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-[#004737]">{suggestion.title}</div>
                        <div className="text-xs text-gray-600">{suggestion.description}</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* ✅ Recent Activity (Dynamic) */}
          {recentActivity.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.7 }}
              className="bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-[#5FFFC1] p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-display text-lg font-semibold text-[#004737]">Recent Activity</h3>
                <Link to="/approvals">
                  <motion.span
                    whileHover={{ x: 5 }}
                    className="text-sm text-[#5FFFC1] hover:text-[#004737] transition-colors flex items-center gap-1 cursor-pointer"
                  >
                    View all
                    <ArrowRight className="h-3 w-3" />
                  </motion.span>
                </Link>
              </div>

              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <motion.div
                    key={`${activity.type}-${activity.created_at}-${index}`}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.8 + index * 0.1 }}
                    whileHover={{ x: 4, backgroundColor: "rgba(243, 244, 246, 0.8)" }}
                    className="flex items-center gap-4 p-3 rounded-xl transition-all cursor-pointer"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                        activity.type === "email_draft"
                          ? "bg-blue-500/10 text-blue-500"
                          : "bg-[#5FFFC1]/20 text-[#004737]"
                      }`}
                    >
                      {activity.type === "email_draft" ? (
                        <Mail className="h-5 w-5" />
                      ) : (
                        <CheckCircle2 className="h-5 w-5" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-[#004737]">{activity.title}</div>
                      <div className="text-xs text-gray-600 truncate">{activity.description}</div>
                    </div>

                    <div className="flex items-center gap-1 text-xs text-gray-600">
                      <Clock className="h-3 w-3" />
                      {activity.time}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
