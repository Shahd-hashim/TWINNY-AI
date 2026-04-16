import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  
  Mail, MessageSquare, CheckCircle, XCircle,
  TrendingUp, Zap, Brain, Sparkles, BarChart3,
  Send, Star, AlertCircle, ArrowRight, Calendar
} from "lucide-react";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Link } from "react-router-dom";

interface Stats {
  totalEmails: number;
  sentEmails: number;
  pendingEmails: number;
  approvedCount: number;
  rejectedCount: number;
  totalChats: number;
  totalMessages: number;
  twinTone: string;
  twinStyle: string;
  approvalRate: number;
  twinScore: number;
  busiestDay: string;
  totalMeetings: number;
  pendingMeetings: number;
  personaTone: number | null;
  personaFormality: number | null;
  personaRisk: number | null;
  personaPositivity: number | null;
  personaRhythm: string | null;
  personaDecision: string | null;
  personaSampleTexts: string | null;
  personaAnalysis: boolean | null;
  recentActivity: { date: string; emails: number; chats: number; meetings: number }[];
}

const Analytics = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) loadStats();
  }, [user]);

  const loadStats = async () => {
    setIsLoading(true);
    try {
      const [
        { data: emails },
        { data: approvals },
        { data: chats },
        { data: messages },
        { data: persona },
        { data: calendarEvents },
      ] = await Promise.all([
        supabase.from("email_drafts").select("*").eq("user_id", user!.id),
        supabase.from("approvals").select("*").eq("user_id", user!.id),
        supabase.from("chats").select("*").eq("user_id", user!.id),
        supabase.from("chat_messages").select("created_at").eq("user_id", user!.id),
        supabase.from("persona_profiles").select("*").eq("user_id", user!.id).single(),
        supabase.from("approvals").select("*").eq("user_id", user!.id).eq("item_type", "calendar_event"),
      ]);

      const sentEmails = emails?.filter(e => e.status === "sent").length || 0;
      const pendingEmails = emails?.filter(e => e.status === "pending").length || 0;
      const approvedCount = approvals?.filter(a => a.status === "approved").length || 0;
      const rejectedCount = approvals?.filter(a => a.status === "rejected").length || 0;
      const totalApprovals = approvedCount + rejectedCount;
      const approvalRate = totalApprovals > 0 ? Math.round((approvedCount / totalApprovals) * 100) : 0;

      const scoreApproval = approvalRate * 0.4;
      const scoreEmails = Math.min((sentEmails / 10) * 100, 100) * 0.3;
      const scoreChats = Math.min(((chats?.length || 0) / 5) * 100, 100) * 0.2;
      const scorePersona = persona ? 10 : 0;
      const twinScore = Math.round(scoreApproval + scoreEmails + scoreChats + scorePersona);

      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date();
        date.setDate(date.getDate() - (6 - i));
        return date.toISOString().split("T")[0];
      });

      const recentActivity = last7Days.map(date => ({
        date: new Date(date).toLocaleDateString("en-US", { weekday: "short" }),
        emails: emails?.filter(e => e.created_at?.startsWith(date)).length || 0,
        chats: (messages as any[])?.filter(m => m.created_at?.startsWith(date)).length || 0,
        meetings: calendarEvents?.filter(e => e.created_at?.startsWith(date)).length || 0,
      }));

      const busiestIndex = recentActivity.reduce((maxI, day, i, arr) =>
        (day.emails + day.chats + day.meetings) > (arr[maxI].emails + arr[maxI].chats + arr[maxI].meetings) ? i : maxI, 0);
      const busiestDay = recentActivity[busiestIndex].date;

      setStats({
        totalEmails: emails?.length || 0,
        sentEmails,
        pendingEmails,
        approvedCount,
        rejectedCount,
        totalChats: chats?.length || 0,
        totalMessages: messages?.length || 0,
        twinTone: persona?.tone_level || "Balanced",
        twinStyle: persona?.formality_score || "Professional",
        approvalRate,
        twinScore,
        busiestDay,
        totalMeetings: calendarEvents?.length || 0,
        pendingMeetings: calendarEvents?.filter(e => e.status === "pending").length || 0,
        personaTone: persona?.tone_level ?? null,
        personaFormality: persona?.formality_score ?? null,
        personaRisk: persona?.risk_tolerance ?? null,
        personaPositivity: persona?.positivity ?? null,
        personaRhythm: persona?.writing_rhythm ?? null,
        personaDecision: persona?.decision_style ?? null,
        personaSampleTexts: persona?.sample_texts ?? null,
        personaAnalysis: persona?.analysis_complete ?? null,
        recentActivity,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="flex flex-col items-center gap-3">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              className="w-10 h-10 rounded-full border-4 border-[#5FFFC1] border-t-transparent"
            />
            <p className="text-sm text-gray-400">Loading insights...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  const maxActivity = Math.max(
    ...(stats?.recentActivity.map(d => d.emails + d.chats + d.meetings) || [1]), 1
  );

  const tips = [];
  if ((stats?.pendingEmails || 0) > 0)
    tips.push({ text: `You have ${stats?.pendingEmails} pending email${stats!.pendingEmails > 1 ? "s" : ""} waiting for approval`, href: "/email-drafts", color: "text-yellow-600", bg: "bg-yellow-50 border-yellow-200" });
  if ((stats?.approvalRate || 0) < 50 && (stats?.approvedCount || 0) + (stats?.rejectedCount || 0) > 0)
    tips.push({ text: "Your approval rate is low — consider updating your persona for better drafts", href: "/persona-builder", color: "text-red-500", bg: "bg-red-50 border-red-200" });
  if ((stats?.totalChats || 0) === 0)
    tips.push({ text: "You haven't chatted with your twin yet — try it to get personalized help", href: "/chat", color: "text-blue-600", bg: "bg-blue-50 border-blue-200" });
  if ((stats?.twinScore || 0) >= 70)
    tips.push({ text: "Your twin is performing great! Keep approving quality drafts", href: "/approvals", color: "text-[#004737]", bg: "bg-[#5FFFC1]/20 border-[#5FFFC1]/40" });
  if (tips.length === 0)
    tips.push({ text: "Everything looks good! Your twin is active and learning", href: "/dashboard", color: "text-[#004737]", bg: "bg-[#5FFFC1]/20 border-[#5FFFC1]/40" });

  const scoreLabel = (stats?.twinScore || 0) >= 80 ? "Excellent" : (stats?.twinScore || 0) >= 60 ? "Good" : (stats?.twinScore || 0) >= 40 ? "Average" : "Just Starting";
  const scoreColor = (stats?.twinScore || 0) >= 80 ? "#5FFFC1" : (stats?.twinScore || 0) >= 60 ? "#004737" : (stats?.twinScore || 0) >= 40 ? "#f59e0b" : "#9ca3af";

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#004737]">Analytics</h1>
            <p className="text-sm text-gray-500 mt-1">How your twin is performing</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#5FFFC1]/20 border-2 border-[#5FFFC1]/30 flex items-center justify-center">
            <BarChart3 className="h-5 w-5 text-[#004737]" />
          </div>
        </div>

        {/* Top Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: "Emails Drafted", value: stats?.totalEmails || 0, icon: Mail },
            { label: "Emails Sent", value: stats?.sentEmails || 0, icon: Send },
            { label: "Chats", value: stats?.totalChats || 0, icon: MessageSquare },
            { label: "Meetings", value: stats?.totalMeetings || 0, icon: Calendar },
          ].map((stat, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: i * 0.1, type: "spring", stiffness: 200 }}
              whileHover={{ scale: 1.05, y: -4 }}
              className="bg-[#5FFFC1]/20 rounded-2xl border-2 border-[#5FFFC1]/30 p-4 relative overflow-hidden"
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: 3, repeat: Infinity, delay: i * 0.5 }}
                className="absolute -top-4 -right-4 w-16 h-16 bg-[#5FFFC1]/20 rounded-full blur-xl"
              />
              <div className="relative z-10">
                <stat.icon className="h-4 w-4 text-[#004737]/40 mb-2" />
                <div className="text-3xl font-bold text-[#004737]">{stat.value}</div>
                <div className="text-xs mt-1 font-medium text-[#004737]/60">{stat.label}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Twin Score + Approval Rate + Persona */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

          {/* Twin Score */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white/80 rounded-2xl border-2 border-gray-100 p-5 flex flex-col items-center justify-center"
          >
            <div className="flex items-center gap-2 mb-3">
              <Star className="h-4 w-4 text-[#004737]" />
              <span className="text-sm font-semibold text-[#004737]">Twin Score</span>
            </div>
            <div className="relative w-28 h-28">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="10" />
                <motion.circle
                  cx="50" cy="50" r="40" fill="none"
                  stroke={scoreColor} strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 40 * (1 - (stats?.twinScore || 0) / 100) }}
                  transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-[#004737]">{stats?.twinScore}</span>
                <span className="text-[10px] text-gray-400">/ 100</span>
              </div>
            </div>
            <span className="mt-3 text-sm font-bold px-3 py-1 rounded-full bg-[#5FFFC1]/20 text-[#004737]">
              {scoreLabel}
            </span>
          </motion.div>

          {/* Approval Rate */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-white/80 rounded-2xl border-2 border-gray-100 p-5 flex flex-col items-center justify-center"
          >
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle className="h-4 w-4 text-[#004737]" />
              <span className="text-sm font-semibold text-[#004737]">Approval Rate</span>
            </div>
            <div className="relative w-28 h-28">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="10" />
                <motion.circle
                  cx="50" cy="50" r="40" fill="none"
                  stroke="#5FFFC1" strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 40}`}
                  initial={{ strokeDashoffset: 2 * Math.PI * 40 }}
                  animate={{ strokeDashoffset: 2 * Math.PI * 40 * (1 - (stats?.approvalRate || 0) / 100) }}
                  transition={{ duration: 1.5, delay: 0.5, ease: "easeOut" }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-[#004737]">{stats?.approvalRate}%</span>
                <span className="text-[10px] text-gray-400">approved</span>
              </div>
            </div>
            <div className="flex gap-3 mt-3">
              <span className="text-xs text-green-600 flex items-center gap-1">
                <CheckCircle className="h-3 w-3" /> {stats?.approvedCount}
              </span>
              <span className="text-xs text-red-500 flex items-center gap-1">
                <XCircle className="h-3 w-3" /> {stats?.rejectedCount}
              </span>
            </div>
          </motion.div>

          {/* Twin Persona */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white/80 rounded-2xl border-2 border-gray-100 p-5"
          >
            <div className="flex items-center gap-2 mb-4">
              <Brain className="h-4 w-4 text-[#004737]" />
              <span className="text-sm font-semibold text-[#004737]">Twin Persona</span>
            </div>
            <div className="space-y-3">
              {[
                { label: "Tone", value: stats?.twinTone || "—" },
                { label: "Style", value: stats?.twinStyle || "—" },
                { label: "Messages", value: `${stats?.totalMessages || 0} total` },
                { label: "Meetings", value: `${stats?.totalMeetings || 0} total` },
                { label: "Busiest Day", value: stats?.busiestDay || "—" },
              ].map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <span className="text-xs text-gray-400">{item.label}</span>
                  <span className="text-xs font-semibold text-[#004737] bg-[#5FFFC1]/20 px-2 py-0.5 rounded-full capitalize">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Activity Chart */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="bg-white/80 rounded-2xl border-2 border-gray-100 p-5"
        >
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-[#004737]" />
              <span className="text-sm font-semibold text-[#004737]">Activity — Last 7 Days</span>
            </div>
            <div className="flex items-center gap-4 text-xs text-gray-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#5FFFC1] inline-block" /> Emails
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#004737] inline-block" /> Chats
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#004737]/40 inline-block" /> Meetings
              </span>
            </div>
          </div>
          <div className="flex items-end gap-3 h-32">
            {stats?.recentActivity.map((day, i) => {
              const emailH = (day.emails / maxActivity) * 100;
              const chatH = (day.chats / maxActivity) * 100;
              const meetingH = (day.meetings / maxActivity) * 100;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                  <div className="w-full flex flex-col justify-end gap-0.5" style={{ height: "100px" }}>
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${meetingH}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 }}
                      className="w-full bg-[#004737]/40 rounded-t-sm"
                      style={{ minHeight: meetingH > 0 ? "4px" : "0" }}
                    />
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${chatH}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 + 0.1 }}
                      className="w-full bg-[#004737]/80 rounded-t-sm"
                      style={{ minHeight: chatH > 0 ? "4px" : "0" }}
                    />
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${emailH}%` }}
                      transition={{ duration: 0.8, delay: i * 0.1 + 0.2 }}
                      className="w-full bg-[#5FFFC1] rounded-t-sm"
                      style={{ minHeight: emailH > 0 ? "4px" : "0" }}
                    />
                  </div>
                  <span className="text-[10px] text-gray-400">{day.date}</span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Quick Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="bg-white/80 rounded-2xl border-2 border-gray-100 p-5"
        >
          <div className="flex items-center gap-2 mb-4">
            <AlertCircle className="h-4 w-4 text-[#004737]" />
            <span className="text-sm font-semibold text-[#004737]">Quick Tips</span>
          </div>
          <div className="space-y-3">
            {tips.map((tip, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 + i * 0.1 }}
              >
                <Link
                  to={tip.href}
                  className={`flex items-center justify-between p-3 rounded-xl border ${tip.bg} hover:opacity-80 transition-opacity`}
                >
                  <p className={`text-sm font-medium ${tip.color}`}>{tip.text}</p>
                  <ArrowRight className={`h-4 w-4 flex-shrink-0 ml-2 ${tip.color}`} />
                </Link>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Persona Completeness */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65 }}
          className="bg-white/80 rounded-2xl border-2 border-gray-100 p-5"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-[#004737]" />
              <span className="text-sm font-semibold text-[#004737]">Persona Completeness</span>
            </div>
            <Link to="/persona-builder"
              className="text-xs text-[#004737] font-semibold hover:underline flex items-center gap-1">
              Complete <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
          {(() => {
            const fields = [
              { label: "Tone Level", done: stats?.personaTone !== null && stats?.personaTone !== undefined },
              { label: "Formality", done: stats?.personaFormality !== null && stats?.personaFormality !== undefined },
              { label: "Risk Tolerance", done: stats?.personaRisk !== null && stats?.personaRisk !== undefined },
              { label: "Positivity", done: stats?.personaPositivity !== null && stats?.personaPositivity !== undefined },
              { label: "Writing Rhythm", done: !!stats?.personaRhythm },
              { label: "Decision Style", done: !!stats?.personaDecision },
              { label: "Sample Texts", done: !!stats?.personaSampleTexts },
              { label: "Analysis", done: stats?.personaAnalysis === true },
            ];
            const completed = fields.filter(f => f.done).length;
            const percentage = Math.round((completed / fields.length) * 100);
            return (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-2">
                    <span className="text-gray-400">{completed} of {fields.length} completed</span>
                    <span className="font-bold text-[#004737]">{percentage}%</span>
                  </div>
                  <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 1.2, ease: "easeOut", delay: 0.5 }}
                      className={`h-full rounded-full ${percentage >= 80 ? "bg-[#5FFFC1]" : percentage >= 50 ? "bg-yellow-400" : "bg-red-400"}`}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {fields.map((field, i) => (
                    <motion.div
                      key={i}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.6 + i * 0.05 }}
                      className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-medium ${
                        field.done ? "bg-[#5FFFC1]/20 border-[#5FFFC1]/40 text-[#004737]" : "bg-gray-50 border-gray-200 text-gray-400"
                      }`}
                    >
                      {field.done
                        ? <CheckCircle className="h-3 w-3 text-[#004737] flex-shrink-0" />
                        : <XCircle className="h-3 w-3 text-gray-300 flex-shrink-0" />
                      }
                      {field.label}
                    </motion.div>
                  ))}
                </div>
                {percentage < 100 && (
                  <Link to="/persona-builder"
                    className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold text-sm transition-colors">
                    <Sparkles className="h-4 w-4" />
                    Complete Your Persona
                  </Link>
                )}
              </div>
            );
          })()}
        </motion.div>

        {/* Twin Insights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="bg-gradient-to-br from-[#004737] to-[#003830] rounded-2xl p-5 text-white"
        >
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="h-4 w-4 text-[#5FFFC1]" />
            <span className="text-sm font-semibold">Twin Insights</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                icon: Zap,
                title: "Activity Level",
                value: (stats?.totalMessages || 0) > 10 ? "High" : "Getting started",
                sub: `${stats?.totalMessages || 0} messages exchanged`,
              },
              {
                icon: Star,
                title: "Twin Score",
                value: scoreLabel,
                sub: `${stats?.twinScore || 0} out of 100`,
              },
              {
                icon: Brain,
                title: "Twin Status",
                value: "Active",
                sub: `${stats?.twinTone || "Balanced"} tone · ${stats?.busiestDay || "—"} busiest`,
              },
            ].map((insight, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.8 + i * 0.1 }}
                className="bg-white/10 rounded-xl p-4 backdrop-blur-sm"
              >
                <insight.icon className="h-5 w-5 text-[#5FFFC1] mb-2" />
                <p className="text-xs text-white/60">{insight.title}</p>
                <p className="font-bold text-white mt-0.5">{insight.value}</p>
                <p className="text-xs text-white/40 mt-1">{insight.sub}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>

      </div>
    </DashboardLayout>
  );
};

export default Analytics;