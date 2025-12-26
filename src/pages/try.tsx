import { useEffect, useState } from "react";
import { 
  Brain, 
  MessageSquare, 
  CheckCircle2, 
  Mail, 
  Clock,
  Sparkles,
  ArrowRight
} from "lucide-react";

interface Stats {
  messagesCount: number;
  pendingApprovals: number;
  emailDrafts: number;
  personaAccuracy: number;
}

interface PersonaProfile {
  tone_level: number;
  formality_score: number;
  risk_tolerance: number;
  positivity: number;
  analysis_complete: boolean;
}

const Dashboard = () => {
  const [stats] = useState<Stats>({
    messagesCount: 47,
    pendingApprovals: 3,
    emailDrafts: 12,
    personaAccuracy: 94,
  });
  
  const [persona] = useState<PersonaProfile>({
    tone_level: 65,
    formality_score: 55,
    risk_tolerance: 70,
    positivity: 75,
    analysis_complete: true,
  });
  
  const [recentActivity] = useState([
    { type: "email_draft", title: "Meeting Follow-up", description: "Draft email to team about project status", time: "2 hours ago" },
    { type: "task", title: "Task Suggestion", description: "Review Q4 budget proposal", time: "5 hours ago" },
    { type: "message", title: "Chat Response", description: "Answered question about marketing strategy", time: "1 day ago" },
  ]);

  const getToneLabel = (value: number) => 
    value > 60 ? "Friendly" : value > 40 ? "Balanced" : "Direct";
  
  const getFormalityLabel = (value: number) =>
    value > 60 ? "Professional" : value > 40 ? "Semi-formal" : "Casual";
  
  const getRiskLabel = (value: number) =>
    value > 60 ? "Bold" : value > 40 ? "Moderate" : "Cautious";
  
  const getPositivityLabel = (value: number) =>
    value > 60 ? "High" : value > 40 ? "Balanced" : "Pragmatic";

  const userName = "Alex";

  const statsData = [
    { label: "Messages Exchanged", value: stats.messagesCount.toString(), change: "All time", icon: MessageSquare },
    { label: "Pending Approvals", value: stats.pendingApprovals.toString(), change: stats.pendingApprovals > 0 ? "New" : "None", icon: CheckCircle2 },
    { label: "Email Drafts", value: stats.emailDrafts.toString(), change: "Total", icon: Mail },
    { label: "Persona Status", value: persona?.analysis_complete ? "Active" : "Setup", change: persona?.analysis_complete ? "Ready" : "Needed", icon: Brain },
  ];

  const suggestions = persona?.analysis_complete ? [
    { title: "Chat with your twin", description: "Start a conversation to get personalized assistance", priority: "high" },
    { title: "Review email drafts", description: "Check AI-generated drafts for approval", priority: "medium" },
    { title: "Update persona settings", description: "Add more samples to improve accuracy", priority: "low" },
  ] : [
    { title: "Complete persona setup", description: "Upload writing samples to activate your twin", priority: "high" },
    { title: "Explore the dashboard", description: "Learn about all the features available", priority: "medium" },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Background gradient - light ethereal */}
      <div 
        className="fixed inset-0 -z-10" 
        style={{
          background: `
            linear-gradient(-145deg,
              #fdfefe 0%,
              #e3fffbff 10%,
              #f3f8ffff 12%,
              #ffffff 20%,
              #e3fffbff 25%,
              #ffffffff 35%,
              #e3fffbff 45%,
              #ffffffff 60%,
              #e3fffbff 80%,
              #ffffffff 100%)
          `
        }}
      />

      {/* Subtle animated background elements */}
      <div className="fixed top-20 right-20 w-64 h-64 bg-[#5FFFC1] rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse -z-10" />
      <div className="fixed bottom-20 left-20 w-64 h-64 bg-[#004737] rounded-full mix-blend-multiply filter blur-3xl opacity-5 animate-pulse -z-10" />

      <div className="container mx-auto px-4 py-8 max-w-7xl">
        <div className="space-y-8">
          {/* Header */}
          <div className="animate-fade-in" style={{ animationDelay: "0ms" }}>
            <h1 className="text-3xl font-bold mb-2 text-[#004737]">Welcome back, {userName}</h1>
            <p className="text-gray-700">
              {persona?.analysis_complete 
                ? "Here's what your twin has been up to."
                : "Complete your persona setup to activate your digital twin."}
            </p>
          </div>

          {/* Stats Grid */}
          <div
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in"
            style={{ animationDelay: "100ms" }}
          >
            {statsData.map((stat, index) => (
              <div
                key={stat.label}
                className="bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-[#5FFFC1] p-5 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 group"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-[#004737]/10 flex items-center justify-center group-hover:bg-[#5FFFC1]/20 transition-colors duration-300">
                    <stat.icon className="h-5 w-5 text-[#004737] group-hover:text-[#5FFFC1] transition-colors duration-300" />
                  </div>
                  <span className="text-xs font-medium text-[#5FFFC1] bg-[#5FFFC1]/10 px-2 py-1 rounded-full">
                    {stat.change}
                  </span>
                </div>
                <div className="text-2xl font-bold mb-1 text-[#004737]">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Twin Status Card */}
            <div
              className="lg:col-span-2 bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-[#5FFFC1] p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 animate-fade-in"
              style={{ animationDelay: "200ms" }}
            >
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#004737] to-[#5FFFC1] flex items-center justify-center shadow-lg">
                  <Sparkles className="h-8 w-8 text-white" />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-[#004737]">Your Digital Twin</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className={`w-2 h-2 rounded-full ${persona?.analysis_complete ? "bg-[#5FFFC1] animate-pulse" : "bg-yellow-500"}`} />
                    <span className="text-sm text-gray-700">
                      {persona?.analysis_complete ? "Active and learning" : "Awaiting persona setup"}
                    </span>
                  </div>
                </div>
              </div>

              {persona?.analysis_complete ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-3 rounded-xl bg-gray-100/80 hover:bg-[#5FFFC1]/10 transition-colors duration-300">
                    <div className="text-lg font-semibold text-[#004737]">{getToneLabel(persona.tone_level)}</div>
                    <div className="text-xs text-gray-600">Tone</div>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-gray-100/80 hover:bg-[#5FFFC1]/10 transition-colors duration-300">
                    <div className="text-lg font-semibold text-[#004737]">{getFormalityLabel(persona.formality_score)}</div>
                    <div className="text-xs text-gray-600">Style</div>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-gray-100/80 hover:bg-[#5FFFC1]/10 transition-colors duration-300">
                    <div className="text-lg font-semibold text-[#004737]">{getRiskLabel(persona.risk_tolerance)}</div>
                    <div className="text-xs text-gray-600">Risk Level</div>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-gray-100/80 hover:bg-[#5FFFC1]/10 transition-colors duration-300">
                    <div className="text-lg font-semibold text-[#004737]">{getPositivityLabel(persona.positivity)}</div>
                    <div className="text-xs text-gray-600">Positivity</div>
                  </div>
                </div>
              ) : (
                <div className="p-6 rounded-xl bg-gray-100/80 mb-6 text-center">
                  <p className="text-gray-700 mb-4">
                    Your digital twin needs your writing samples to learn your communication style.
                  </p>
                </div>
              )}

              <button className="w-full px-6 py-3 bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold rounded-lg transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl flex items-center justify-center gap-2">
                {persona?.analysis_complete ? "Chat with Your Twin" : "Complete Persona Setup"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>

            {/* Suggestions */}
            <div
              className="bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-[#5FFFC1] p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 animate-fade-in"
              style={{ animationDelay: "300ms" }}
            >
              <h3 className="text-lg font-semibold mb-4 text-[#004737]">Suggestions</h3>
              <div className="space-y-3">
                {suggestions.map((suggestion, index) => (
                  <div
                    key={index}
                    className="p-3 rounded-xl bg-gray-100/80 hover:bg-[#5FFFC1]/10 transition-colors cursor-pointer"
                  >
                    <div className="flex items-start gap-2 mb-1">
                      <span className={`w-2 h-2 rounded-full mt-1.5 ${
                        suggestion.priority === 'high' ? 'bg-red-500' :
                        suggestion.priority === 'medium' ? 'bg-yellow-500' : 'bg-[#5FFFC1]'
                      }`} />
                      <div>
                        <div className="text-sm font-medium text-[#004737]">{suggestion.title}</div>
                        <div className="text-xs text-gray-600">{suggestion.description}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          {recentActivity.length > 0 && (
            <div
              className="bg-white/80 backdrop-blur-sm border border-gray-200 hover:border-[#5FFFC1] p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 animate-fade-in"
              style={{ animationDelay: "400ms" }}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-[#004737]">Recent Activity</h3>
                <a href="/approvals" className="text-sm text-[#5FFFC1] hover:text-[#004737] transition-colors">
                  View all
                </a>
              </div>
              <div className="space-y-4">
                {recentActivity.map((activity, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-4 p-3 rounded-xl hover:bg-gray-100/80 transition-colors"
                  >
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      activity.type === 'email_draft' ? 'bg-blue-500/10 text-blue-500' :
                      activity.type === 'task' ? 'bg-[#5FFFC1]/20 text-[#004737]' :
                      'bg-purple-500/10 text-purple-500'
                    }`}>
                      {activity.type === 'email_draft' ? <Mail className="h-5 w-5" /> :
                       activity.type === 'task' ? <CheckCircle2 className="h-5 w-5" /> :
                       <MessageSquare className="h-5 w-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium text-[#004737]">{activity.title}</div>
                      <div className="text-xs text-gray-600 truncate">{activity.description}</div>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-600">
                      <Clock className="h-3 w-3" />
                      {activity.time}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Custom animation */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fadeIn 0.6s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;