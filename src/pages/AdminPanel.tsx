import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Users, Mail, MessageSquare, ShieldCheck, Loader2, Ban, BarChart3 } from "lucide-react";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAdmin } from "@/hooks/useAdmin";
import { Navigate } from "react-router-dom";


interface UserData {
  id: string;
  user_id: string;
  full_name: string | null;
  role?: string; // ضيفي ? عشان optional
  created_at: string;
  updated_at: string;
  avatar_url: string | null;
  emailCount?: number;
  chatCount?: number;
}

const AdminPanel = () => {
  const { isAdmin, isLoading: adminLoading } = useAdmin();
  const [users, setUsers] = useState<UserData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({ totalUsers: 0, totalEmails: 0, totalChats: 0 });

  useEffect(() => {
    if (isAdmin) loadData();
  }, [isAdmin]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("*")
        .order("created_at", { ascending: false });

      const { data: emails } = await supabase.from("email_drafts").select("user_id");
      const { data: chats } = await supabase.from("chats").select("user_id");

      const enhancedUsers = (profiles || []).map(profile => ({
        ...profile,
        emailCount: emails?.filter(e => e.user_id === profile.user_id).length || 0,
        chatCount: chats?.filter(c => c.user_id === profile.user_id).length || 0,
      }));

      setUsers(enhancedUsers);
      setStats({
        totalUsers: profiles?.length || 0,
        totalEmails: emails?.length || 0,
        totalChats: chats?.length || 0,
      });
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  // لو لسه بيتشيك
  if (adminLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      </DashboardLayout>
    );
  }

  // لو مش admin يرجع للـ dashboard
  if (!isAdmin) return <Navigate to="/dashboard" />;

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-6">

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-[#004737]">Admin Panel</h1>
            <p className="text-sm text-gray-500 mt-1">Manage users and monitor the app</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#5FFFC1]/20 border-2 border-[#5FFFC1]/30 flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-[#004737]" />
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Total Users", value: stats.totalUsers, icon: Users },
            { label: "Total Emails", value: stats.totalEmails, icon: Mail },
            { label: "Total Chats", value: stats.totalChats, icon: MessageSquare },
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

        {/* Users Table */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white/80 rounded-2xl border-2 border-gray-100 overflow-hidden"
        >
          <div className="p-5 border-b border-gray-100 flex items-center gap-2">
            <Users className="h-4 w-4 text-[#004737]" />
            <span className="text-sm font-semibold text-[#004737]">All Users</span>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-gray-400" />
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {users.map((user, i) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="flex items-center justify-between p-4 hover:bg-gray-50/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-[#5FFFC1]/20 flex items-center justify-center font-bold text-[#004737] text-sm">
                      {user.full_name?.charAt(0)?.toUpperCase() || "?"}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-[#004737]">{user.full_name || "Unknown"}</p>
                      <p className="text-xs text-gray-400">
                        Joined {new Date(user.created_at).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4">
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <Mail className="h-3 w-3" /> {user.emailCount}
                    </span>
                    <span className="text-xs text-gray-400 flex items-center gap-1">
                      <MessageSquare className="h-3 w-3" /> {user.chatCount}
                    </span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      user.role === "admin"
                        ? "bg-[#5FFFC1]/20 text-[#004737]"
                        : "bg-gray-100 text-gray-500"
                    }`}>
                      {user.role || "user"}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>

      </div>
    </DashboardLayout>
  );
};

export default AdminPanel;