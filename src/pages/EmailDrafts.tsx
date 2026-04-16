import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Mail, Clock, Send, Eye, Edit3, Trash2, RefreshCw, 
  Inbox, Link2, Loader2, Sparkles, CheckCircle, X, Save 
} from "lucide-react";
import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface EmailDraft {
  id: string;
  original_subject: string;
  original_sender: string;
  original_snippet: string | null;
  draft_text: string;
  tone: string | null;
  status: string;
  created_at: string;
}

interface EmailAccount {
  id: string;
  provider: string;
  email: string;
}

interface FetchedEmail {
  id: string;
  subject: string;
  sender: string;
  snippet: string;
  date: string;
  provider: string;
}

const EmailDrafts = () => {
  const { user, session } = useAuth();
  const { toast } = useToast();
  const [drafts, setDrafts] = useState<EmailDraft[]>([]);
  const [selectedDraft, setSelectedDraft] = useState<EmailDraft | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editedText, setEditedText] = useState("");
  const [accounts, setAccounts] = useState<EmailAccount[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isConnecting, setIsConnecting] = useState(false);
  const [showConnectDialog, setShowConnectDialog] = useState(false);
  const [showEmailsDialog, setShowEmailsDialog] = useState(false);
  const [fetchedEmails, setFetchedEmails] = useState<FetchedEmail[]>([]);
  const [isFetchingEmails, setIsFetchingEmails] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Load drafts
      const { data: draftsData, error: draftsError } = await supabase
        .from("email_drafts")
        .select("*")
        .eq("user_id", user!.id)
        .order("created_at", { ascending: false });

      if (draftsError) throw draftsError;
      setDrafts(draftsData || []);

      // Load connected accounts
      const { data: accountsData, error: accountsError } = await supabase
        .rpc("get_user_email_accounts");

      if (accountsError) throw accountsError;
      setAccounts(accountsData || []);
    } catch (err) {
      console.error("Error loading data:", err);
      toast({
        title: "Error",
        description: "Failed to load email data",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };
  //
const [emailStyle, setEmailStyle] = useState<{
  style: string;
  confidence: number;
  explanation: string;
} | null>(null);
//
  const handleEdit = (draft: EmailDraft) => {
    setIsEditing(true);
    setEditedText(draft.draft_text);
  };

  const handleSaveEdit = async () => {
    if (!selectedDraft) return;
    
    try {
      console.log("Saving edit for draft:", selectedDraft.id);
      console.log("New text:", editedText);
      
      // Update in database
      const { error } = await supabase
        .from("email_drafts")
        .update({ draft_text: editedText })
        .eq("id", selectedDraft.id);

      if (error) throw error;

      // Update local state - CRITICAL FOR SYNC
      const updatedDraft = { ...selectedDraft, draft_text: editedText };
      
      setDrafts(prev => prev.map(d => 
        d.id === selectedDraft.id ? updatedDraft : d
      ));
      
      // Update selected draft with new text
      setSelectedDraft(updatedDraft);
      setIsEditing(false);
      
      console.log("Draft updated successfully");
      
      toast({
        title: "Draft Updated",
        description: "Your changes have been saved successfully.",
      });
    } catch (err) {
      console.error("Save error:", err);
      toast({
        title: "Error",
        description: "Failed to save changes",
        variant: "destructive",
      });
    }
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditedText(selectedDraft?.draft_text || "");
  };

  const handleApprove = async (draft: EmailDraft) => {
    try {
      const { error } = await supabase
        .from("email_drafts")
        .update({ status: "approved" })
        .eq("id", draft.id);

      if (error) throw error;

      const updatedDraft = { ...draft, status: "approved" };
      
      setDrafts(prev => prev.map(d => 
        d.id === draft.id ? updatedDraft : d
      ));
      
      setSelectedDraft(updatedDraft);
      
      toast({
        title: "Draft Approved",
        description: "The email draft has been approved and ready to send.",
      });
    } catch (err) {
      console.error("Approve error:", err);
      toast({
        title: "Error",
        description: "Failed to approve draft",
        variant: "destructive",
      });
    }
  };

  const handleSend = async (draft: EmailDraft) => {
    if (!session) {
      toast({
        title: "Error",
        description: "You must be logged in to send emails",
        variant: "destructive",
      });
      return;
    }

    // Prevent sending if still in edit mode
    if (isEditing) {
      toast({
        title: "Warning",
        description: "Please save your changes before sending",
        variant: "destructive",
      });
      return;
    }
    
    setIsSending(true);
    
    try {
      console.log("=== SENDING EMAIL ===");
      console.log("Draft ID:", draft.id);
      console.log("Draft text length:", draft.draft_text.length);
      console.log("Recipient:", draft.original_sender);
      
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/send-email`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ draftId: draft.id }),
        }
      );

      const data = await response.json();
      //
      if (data.emailStyle) {
  setEmailStyle(data.emailStyle);
}//

      
      if (!response.ok) {
        console.error("Send email error response:", data);
        throw new Error(data.error || "Failed to send email");
      }

      console.log("Email sent successfully:", data);

      // Update local state
      const updatedDraft = { ...draft, status: "sent" };
      
      setDrafts(prev => prev.map(d => 
        d.id === draft.id ? updatedDraft : d
      ));
      
      setSelectedDraft(updatedDraft);
      
      toast({
        title: "Email Sent Successfully! ",
        description: `Your email to ${draft.original_sender} has been delivered.`,
      });
      
    } catch (err) {
      console.error("Send error:", err);
      const errorMessage = err instanceof Error ? err.message : "Unknown error occurred";
      toast({
        title: "Failed to Send Email",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      const { error } = await supabase
        .from("email_drafts")
        .delete()
        .eq("id", id);

      if (error) throw error;

      setDrafts(prev => prev.filter(d => d.id !== id));
      toast({
        title: "Draft Deleted",
        description: "The email draft has been deleted.",
      });
      setSelectedDraft(null);
      setIsEditing(false);
    } catch (err) {
      console.error("Delete error:", err);
      toast({
        title: "Error",
        description: "Failed to delete draft",
        variant: "destructive",
      });
    }
  };

  const connectEmail = async (provider: "gmail" | "outlook") => {
  if (!session) return;

  setIsConnecting(true);
  try {
const redirectUri = `${window.location.origin}/oauth/callback`;

    // خزّني provider احتياطي
    localStorage.setItem("email_oauth_provider", provider);

    const response = await fetch(
      `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/email-oauth`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          action: "get-auth-url",
          provider,
          redirectUri,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error || "Failed to get auth URL");
    }

    // ✅ مهم: متعدليش authUrl ولا state
    window.location.href = data.authUrl;
  } catch (err) {
    console.error("Connect error:", err);
    toast({
      title: "Connection Failed",
      description: err instanceof Error ? err.message : "Unknown error",
      variant: "destructive",
    });
    setIsConnecting(false);
  }
};


  const fetchEmails = async (provider: string) => {
    if (!session) return;
    
    setIsFetchingEmails(true);
    setShowEmailsDialog(true);
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/fetch-emails`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ provider }),
        }
      );

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch emails");
      }

      setFetchedEmails(data.emails);
    } catch (err) {
      console.error("Fetch emails error:", err);
      toast({
        title: "Fetch Failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
      setShowEmailsDialog(false);
    } finally {
      setIsFetchingEmails(false);
    }
  };

  const generateDraft = async (email: FetchedEmail, tone: string = "balanced") => {
    if (!session) return;
    
    setIsGenerating(true);
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/generate-email-draft`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({ email, tone }),
        }
      );

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to generate draft");
      }

      toast({
        title: "Draft Generated",
        description: "AI draft has been created based on your persona",
      });
      
      setFetchedEmails(prev => prev.filter(e => e.id !== email.id));
      loadData();
    } catch (err) {
      console.error("Generate draft error:", err);
      toast({
        title: "Generation Failed",
        description: err instanceof Error ? err.message : "Unknown error",
        variant: "destructive",
      });
    } finally {
      setIsGenerating(false);
    }
  };

  const disconnectAccount = async (accountId: string) => {
    if (!session) return;
    
    try {
      const response = await fetch(
        `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/email-oauth`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            action: "disconnect",
            accountId,
          }),
        }
      );

      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || "Failed to disconnect account");
      }

      setAccounts(prev => prev.filter(a => a.id !== accountId));
      toast({
        title: "Account Disconnected",
        description: "Email account has been removed.",
      });
    } catch (err) {
      console.error("Disconnect error:", err);
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Failed to disconnect account",
        variant: "destructive",
      });
    }
  };

  const draftCount = drafts.filter(d => d.status === "pending").length;

<<<<<<< HEAD
 return (
  <DashboardLayout>
    <div className="space-y-6 pb-6">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#004737]">Email Drafts</h1>
          <p className="text-sm text-gray-600 mt-1">
            {draftCount} pending {draftCount === 1 ? "draft" : "drafts"}
          </p>
        </div>
        <div className="flex gap-2 flex-shrink-0">
          <Button size="sm" onClick={() => setShowConnectDialog(true)}
            className="bg-white/80 border-2 border-[#5FFFC1] text-[#004737] hover:bg-[#5FFFC1]/10 font-semibold whitespace-nowrap">
            <Link2 className="h-4 w-4 mr-1" />
            <span className="hidden sm:inline">Connect Email</span>
            <span className="sm:hidden">Connect</span>
          </Button>
          {accounts.length > 0 && (
            <Button size="sm" onClick={() => fetchEmails(accounts[0].provider)}
              className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold whitespace-nowrap">
              <RefreshCw className="h-4 w-4 sm:mr-1" />
              <span className="hidden sm:inline">Fetch Emails</span>
            </Button>
          )}
        </div>
      </div>

      {/* Connected Account */}
      {accounts.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {accounts.map(account => (
            <div key={account.id} className="flex items-center gap-2 px-3 py-1.5 bg-gray-100/80 rounded-full text-sm">
              <Mail className="h-3.5 w-3.5 text-[#004737]" />
              <span className="text-[#004737]">{account.email}</span>
              <button onClick={() => disconnectAccount(account.id)} className="text-gray-600 hover:text-red-600 ml-1">×</button>
            </div>
          ))}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Drafts", value: drafts.length, sub: "all time" },
          { label: "Pending", value: drafts.filter(d => d.status === "pending").length, sub: "awaiting review" },
          { label: "Sent", value: drafts.filter(d => d.status === "sent").length, sub: "delivered" },
          { 
            label: "Avg Response", 
            sub: "response time",
            value: (() => {
              const sentDrafts = drafts.filter(d => d.status === "sent");
              if (sentDrafts.length === 0) return "—";
              const avg = sentDrafts.reduce((acc, d) => {
                const hours = (new Date().getTime() - new Date(d.created_at).getTime()) / 3600000;
                return acc + hours;
              }, 0) / sentDrafts.length;
              return avg < 24 ? `${Math.round(avg)}h` : `${Math.round(avg/24)}d`;
            })(),
          },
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
              <div className="text-3xl font-bold text-[#004737]">{stat.value}</div>
              <div className="text-xs mt-1 font-medium text-[#004737]/60">{stat.label} {stat.sub}</div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

=======
  return (
    <DashboardLayout>
      <div className="grid lg:grid-cols-2 gap-6 h-[calc(100vh-8rem)]">
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
        {/* Drafts List */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
<<<<<<< HEAD
          className={`flex flex-col min-h-[600px] lg:h-[calc(100vh-16rem)] ${selectedDraft ? 'hidden lg:flex' : 'flex'}`}
        >
=======
          className="flex flex-col"
        >
          <div className="mb-4 flex items-start justify-between">
            <div>
              <h1 className="font-display text-3xl font-bold mb-2 text-[#004737]">
                Email Drafts
              </h1>
              <p className="text-gray-700">
                {draftCount} pending {draftCount === 1 ? "draft" : "drafts"}
              </p>
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={() => setShowConnectDialog(true)}
                className="bg-white/80 border-2 border-[#5FFFC1] text-[#004737] hover:bg-[#5FFFC1]/10 font-semibold"
              >
                <Link2 className="h-4 w-4 mr-1" />
                Connect Email
              </Button>
              {accounts.length > 0 && (
                <Button
                  size="sm"
                  onClick={() => fetchEmails(accounts[0].provider)}
                  className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold"
                >
                  <RefreshCw className="h-4 w-4 mr-1" />
                  Fetch Emails
                </Button>
              )}
            </div>
          </div>

          {/* Connected Accounts */}
          {accounts.length > 0 && (
            <div className="mb-4 flex flex-wrap gap-2">
              {accounts.map(account => (
                <div
                  key={account.id}
                  className="flex items-center gap-2 px-3 py-1.5 bg-gray-100/80 rounded-full text-sm"
                >
                  <Mail className="h-3.5 w-3.5 text-[#004737]" />
                  <span className="text-[#004737]">{account.email}</span>
                  <button
                    onClick={() => disconnectAccount(account.id)}
                    className="text-gray-600 hover:text-red-600 ml-1"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
          {isLoading ? (
            <div className="flex-1 flex items-center justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-gray-600" />
            </div>
          ) : (
            <div className="flex-1 space-y-3 overflow-y-auto pr-2">
              {drafts.map((draft, index) => (
                <motion.div
                  key={draft.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
<<<<<<< HEAD
                  onClick={() => { setSelectedDraft(draft); setEmailStyle(null); setIsEditing(false); }}
                  className={`bg-white/80 backdrop-blur-sm border-2 shadow-md p-4 rounded-xl cursor-pointer transition-all hover:border-[#5FFFC1] ${
                    selectedDraft?.id === draft.id ? "border-[#5FFFC1] ring-2 ring-[#5FFFC1]/20" : "border-gray-200"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                      draft.status === "pending" ? "bg-yellow-500/10 text-yellow-500"
                      : draft.status === "approved" ? "bg-[#5FFFC1]/30 text-[#004737]"
                      : draft.status === "sent" ? "bg-blue-500/10 text-blue-500"
                      : "bg-gray-200 text-gray-600"
                    }`}>
                      {draft.status === "sent" ? <CheckCircle className="h-5 w-5" /> : <Mail className="h-5 w-5" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-medium truncate text-[#004737]">Re: {draft.original_subject}</h3>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                          draft.status === "pending" ? "bg-yellow-500/10 text-yellow-600"
                          : draft.status === "approved" ? "bg-[#5FFFC1]/30 text-[#004737]"
                          : draft.status === "sent" ? "bg-blue-500/10 text-blue-600"
                          : "bg-gray-200 text-gray-600"
                        }`}>{draft.status}</span>
                      </div>
                      <p className="text-sm text-gray-700 mb-1">To: {draft.original_sender}</p>
                      <p className="text-xs text-gray-600 line-clamp-2">{draft.draft_text}</p>
=======
                  //
                  onClick={() => {
  setSelectedDraft(draft);
  setEmailStyle(null);
  setIsEditing(false);
}}
//
                  className={`bg-white/80 backdrop-blur-sm border-2 shadow-md p-4 rounded-xl cursor-pointer transition-all hover:border-[#5FFFC1] ${
                    selectedDraft?.id === draft.id
                      ? "border-[#5FFFC1] ring-2 ring-[#5FFFC1]/20"
                      : "border-gray-200"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                        draft.status === "pending"
                          ? "bg-yellow-500/10 text-yellow-500"
                          : draft.status === "approved"
                          ? "bg-[#5FFFC1]/30 text-[#004737]"
                          : draft.status === "sent"
                          ? "bg-blue-500/10 text-blue-500"
                          : "bg-gray-200 text-gray-600"
                      }`}
                    >
                      {draft.status === "sent" ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : (
                        <Mail className="h-5 w-5" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-medium truncate text-[#004737]">
                          Re: {draft.original_subject}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                            draft.status === "pending"
                              ? "bg-yellow-500/10 text-yellow-600"
                              : draft.status === "approved"
                              ? "bg-[#5FFFC1]/30 text-[#004737]"
                              : draft.status === "sent"
                              ? "bg-blue-500/10 text-blue-600"
                              : "bg-gray-200 text-gray-600"
                          }`}
                        >
                          {draft.status}
                        </span>
                      </div>
                      <p className="text-sm text-gray-700 mb-1">
                        To: {draft.original_sender}
                      </p>
                      <p className="text-xs text-gray-600 line-clamp-2">
                        {draft.draft_text}
                      </p>
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
                      <div className="flex items-center gap-1 mt-2 text-xs text-gray-600">
                        <Clock className="h-3 w-3" />
                        {new Date(draft.created_at).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}

              {drafts.length === 0 && (
                <div className="text-center py-12">
                  <Inbox className="h-12 w-12 text-gray-400 mx-auto mb-4" />
<<<<<<< HEAD
                  <h3 className="font-semibold text-lg mb-2 text-[#004737]">No drafts yet</h3>
                  <p className="text-gray-700 mb-4">Connect your email and fetch messages to generate AI drafts.</p>
                  <Button onClick={() => setShowConnectDialog(true)}
                    className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold">
                    <Link2 className="h-4 w-4 mr-2" /> Connect Email Account
=======
                  <h3 className="font-semibold text-lg mb-2 text-[#004737]">
                    No drafts yet
                  </h3>
                  <p className="text-gray-700 mb-4">
                    Connect your email and fetch messages to generate AI drafts.
                  </p>
                  <Button
                    onClick={() => setShowConnectDialog(true)}
                    className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold"
                  >
                    <Link2 className="h-4 w-4 mr-2" />
                    Connect Email Account
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
                  </Button>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* Draft Preview */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
<<<<<<< HEAD
          className={`bg-white/80 backdrop-blur-sm border-2 border-gray-200 shadow-md rounded-2xl flex flex-col overflow-hidden min-h-[600px] lg:h-[calc(100vh-16rem)] ${selectedDraft ? 'flex' : 'hidden lg:flex'}`}
        >
          {selectedDraft ? (
            <>
              <button
                onClick={() => { setSelectedDraft(null); setIsEditing(false); }}
                className="lg:hidden flex items-center gap-1 px-4 pt-3 text-sm text-[#004737] font-medium"
              >
                ← Back to drafts
              </button>

              <div className="p-4 border-b border-gray-200">
                <h2 className="font-semibold text-[#004737]">Re: {selectedDraft.original_subject}</h2>
                <p className="text-sm text-gray-700">To: {selectedDraft.original_sender}</p>
=======
          className="bg-white/80 backdrop-blur-sm border-2 border-gray-200 shadow-md rounded-2xl flex flex-col overflow-hidden"
        >
          {selectedDraft ? (
            <>
              <div className="p-4 border-b border-gray-200">
                <h2 className="font-semibold text-[#004737]">
                  Re: {selectedDraft.original_subject}
                </h2>
                <p className="text-sm text-gray-700">
                  To: {selectedDraft.original_sender}
                </p>
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
                {isEditing && (
                  <div className="mt-2 px-3 py-1.5 bg-yellow-50 border border-yellow-200 rounded-lg text-sm text-yellow-800 flex items-center gap-2">
                    <Edit3 className="h-4 w-4" />
                    <span>Editing mode - Save changes before sending</span>
                  </div>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {selectedDraft.original_snippet && (
                  <div className="bg-gray-100/80 p-4 rounded-xl border border-gray-200">
                    <h4 className="text-sm font-medium mb-2 text-gray-700 flex items-center gap-2">
<<<<<<< HEAD
                      <Mail className="h-4 w-4" /> Original Email
                    </h4>
                    <pre className="text-sm whitespace-pre-wrap text-gray-800 font-sans">{selectedDraft.original_snippet}</pre>
=======
                      <Mail className="h-4 w-4" />
                      Original Email
                    </h4>
                    <pre className="text-sm whitespace-pre-wrap text-gray-800 font-sans">
                      {selectedDraft.original_snippet}
                    </pre>
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
                  </div>
                )}

                <div>
                  <h4 className="text-sm font-medium mb-2 text-gray-700 flex items-center gap-2">
<<<<<<< HEAD
                    <Sparkles className="h-4 w-4 text-[#5FFFC1]" /> Your Twin's Draft
                  </h4>

                  {emailStyle && (
                    <div className="mt-4 p-4 rounded-xl border-2 border-[#5FFFC1]/40 bg-[#5FFFC1]/10">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="h-4 w-4 text-[#004737]" />
                        <h4 className="text-sm font-semibold text-[#004737]">Email Style Analysis</h4>
                      </div>
                      <div className="text-sm text-gray-800">
                        <p><span className="font-medium">Style:</span> <span className="capitalize">{emailStyle.style}</span></p>
                        <p className="mt-1 text-xs text-gray-700">{emailStyle.explanation}</p>
                      </div>
                    </div>
                  )}

                  {isEditing ? (
                    <div className="space-y-3">
                      <Textarea value={editedText} onChange={(e) => setEditedText(e.target.value)}
                        className="min-h-[200px] text-sm leading-relaxed font-sans border-2 border-[#5FFFC1] focus:ring-2 focus:ring-[#5FFFC1]/20"
                        placeholder="Edit your draft here..." />
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" onClick={handleSaveEdit}
                          className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold">
                          <Save className="h-4 w-4 mr-1" /> Save Changes
                        </Button>
                        <Button size="sm" variant="outline" onClick={handleCancelEdit}
                          className="border-gray-300 text-gray-700 hover:bg-gray-100">
                          <X className="h-4 w-4 mr-1" /> Cancel
=======
                    <Sparkles className="h-4 w-4 text-[#5FFFC1]" />
                    Your Twin's Draft
                  </h4>
                  {/*  */}
                  {emailStyle && (
  <div className="mt-4 p-4 rounded-xl border-2 border-[#5FFFC1]/40 bg-[#5FFFC1]/10">
    <div className="flex items-center gap-2 mb-2">
      <Sparkles className="h-4 w-4 text-[#004737]" />
      <h4 className="text-sm font-semibold text-[#004737]">
        Email Style Analysis
      </h4>
    </div>

    <div className="text-sm text-gray-800">
      <p>
        <span className="font-medium">Style:</span>{" "}
        <span className="capitalize">{emailStyle.style}</span>
      </p>

      <p className="mt-1 text-xs text-gray-700">
        {emailStyle.explanation}
      </p>
    </div>
  </div>
)}
{/*  */}

                  {isEditing ? (
                    <div className="space-y-3">
                      <Textarea
                        value={editedText}
                        onChange={(e) => setEditedText(e.target.value)}
                        className="min-h-[200px] text-sm leading-relaxed font-sans border-2 border-[#5FFFC1] focus:ring-2 focus:ring-[#5FFFC1]/20"
                        placeholder="Edit your draft here..."
                      />
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          onClick={handleSaveEdit}
                          className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold"
                        >
                          <Save className="h-4 w-4 mr-1" />
                          Save Changes
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleCancelEdit}
                          className="border-gray-300 text-gray-700 hover:bg-gray-100"
                        >
                          <X className="h-4 w-4 mr-1" />
                          Cancel
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-gradient-to-br from-[#5FFFC1]/5 to-teal-50/30 p-4 rounded-xl border-2 border-[#5FFFC1]/30">
<<<<<<< HEAD
                      <pre className="text-sm whitespace-pre-wrap leading-relaxed text-gray-800 font-sans">{selectedDraft.draft_text}</pre>
=======
                      <pre className="text-sm whitespace-pre-wrap leading-relaxed text-gray-800 font-sans">
                        {selectedDraft.draft_text}
                      </pre>
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
                    </div>
                  )}
                </div>
              </div>

              {!isEditing && (
                <>
                  {selectedDraft.status === "pending" && (
                    <div className="p-4 border-t border-gray-200 flex items-center gap-2">
<<<<<<< HEAD
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(selectedDraft)} className="text-gray-700 hover:bg-gray-100/80">
                        <Edit3 className="h-4 w-4 mr-1" /> Edit
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(selectedDraft.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                        <Trash2 className="h-4 w-4 mr-1" /> Delete
                      </Button>
                      <div className="flex-1" />
                      <Button size="sm" onClick={() => handleApprove(selectedDraft)}
                        className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold">
                        <CheckCircle className="h-4 w-4 mr-1" /> Approve
=======
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(selectedDraft)}
                        className="text-gray-700 hover:bg-gray-100/80"
                      >
                        <Edit3 className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(selectedDraft.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                      <div className="flex-1" />
                      <Button
                        size="sm"
                        onClick={() => handleApprove(selectedDraft)}
                        className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Approve
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
                      </Button>
                    </div>
                  )}

                  {selectedDraft.status === "approved" && (
                    <div className="p-4 border-t border-gray-200 flex items-center gap-2">
<<<<<<< HEAD
                      <Button variant="ghost" size="sm" onClick={() => handleEdit(selectedDraft)} className="text-gray-700 hover:bg-gray-100/80">
                        <Edit3 className="h-4 w-4 mr-1" /> Edit
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => handleDelete(selectedDraft.id)} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                        <Trash2 className="h-4 w-4 mr-1" /> Delete
                      </Button>
                      <div className="flex-1" />
                      <Button size="sm" onClick={() => handleSend(selectedDraft)} disabled={isSending}
                        className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold disabled:opacity-50">
                        {isSending ? <><Loader2 className="h-4 w-4 mr-1 animate-spin" />Sending...</> : <><Send className="h-4 w-4 mr-1" />Send Email</>}
=======
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEdit(selectedDraft)}
                        className="text-gray-700 hover:bg-gray-100/80"
                      >
                        <Edit3 className="h-4 w-4 mr-1" />
                        Edit
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(selectedDraft.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        Delete
                      </Button>
                      <div className="flex-1" />
                      <Button
                        size="sm"
                        onClick={() => handleSend(selectedDraft)}
                        disabled={isSending}
                        className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSending ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                            Sending...
                          </>
                        ) : (
                          <>
                            <Send className="h-4 w-4 mr-1" />
                            Send Email
                          </>
                        )}
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
                      </Button>
                    </div>
                  )}

                  {selectedDraft.status === "sent" && (
                    <div className="p-4 border-t border-gray-200 flex items-center justify-center gap-2 text-gray-700 bg-blue-50/50">
                      <CheckCircle className="h-4 w-4 text-blue-600" />
<<<<<<< HEAD
                      <span className="text-sm font-medium">Email sent successfully</span>
=======
                      <span className="text-sm font-medium">
                        Email sent successfully
                      </span>
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
                    </div>
                  )}
                </>
              )}
            </>
          ) : (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <Eye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
<<<<<<< HEAD
                <h3 className="font-semibold text-lg mb-2 text-[#004737]">Select a Draft</h3>
                <p className="text-gray-700">Click on an email draft to preview it</p>
=======
                <h3 className="font-semibold text-lg mb-2 text-[#004737]">
                  Select a Draft
                </h3>
                <p className="text-gray-700">
                  Click on an email draft to preview it
                </p>
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
              </div>
            </div>
          )}
        </motion.div>
<<<<<<< HEAD

      </div>
    </div>
=======
      </div>
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e

      {/* Connect Email Dialog */}
      <Dialog open={showConnectDialog} onOpenChange={setShowConnectDialog}>
        <DialogContent className="bg-white border-gray-200">
          <DialogHeader>
<<<<<<< HEAD
            <DialogTitle className="text-[#004737]">Connect Email Account</DialogTitle>
            <DialogDescription className="text-gray-700">
              Connect your email to let your AI twin analyze incoming messages and generate personalized draft replies.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-4">
            <Button className="justify-start h-14 bg-white/80 border-2 border-gray-300 text-[#004737] hover:border-[#5FFFC1] hover:bg-[#5FFFC1]/10"
              onClick={() => connectEmail("gmail")} disabled={isConnecting || accounts.some(a => a.provider === "gmail")}>
              {isConnecting ? <Loader2 className="h-5 w-5 mr-3 animate-spin" /> : (
                <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24">
                  <path fill="#EA4335" d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115Z" />
                  <path fill="#34A853" d="M16.04 18.013c-1.09.703-2.474 1.078-4.04 1.078a7.077 7.077 0 0 1-6.723-4.823l-4.04 3.067A11.965 11.965 0 0 0 12 24c2.933 0 5.735-1.043 7.834-3l-3.793-2.987Z" />
                  <path fill="#4A90E2" d="M19.834 21c2.195-2.048 3.62-5.096 3.62-9 0-.71-.109-1.473-.272-2.182H12v4.637h6.436c-.317 1.559-1.17 2.766-2.395 3.558L19.834 21Z" />
                  <path fill="#FBBC05" d="M5.277 14.268A7.12 7.12 0 0 1 4.909 12c0-.782.125-1.533.357-2.235L1.24 6.65A11.934 11.934 0 0 0 0 12c0 1.92.445 3.73 1.237 5.335l4.04-3.067Z" />
=======
            <DialogTitle className="text-[#004737]">
              Connect Email Account
            </DialogTitle>
            <DialogDescription className="text-gray-700">
              Connect your email to let your AI twin analyze incoming messages
              and generate personalized draft replies.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-3 py-4">
            <Button
              className="justify-start h-14 bg-white/80 border-2 border-gray-300 text-[#004737] hover:border-[#5FFFC1] hover:bg-[#5FFFC1]/10"
              onClick={() => connectEmail("gmail")}
              disabled={isConnecting || accounts.some(a => a.provider === "gmail")}
            >
              {isConnecting ? (
                <Loader2 className="h-5 w-5 mr-3 animate-spin" />
              ) : (
                <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115Z"
                  />
                  <path
                    fill="#34A853"
                    d="M16.04 18.013c-1.09.703-2.474 1.078-4.04 1.078a7.077 7.077 0 0 1-6.723-4.823l-4.04 3.067A11.965 11.965 0 0 0 12 24c2.933 0 5.735-1.043 7.834-3l-3.793-2.987Z"
                  />
                  <path
                    fill="#4A90E2"
                    d="M19.834 21c2.195-2.048 3.62-5.096 3.62-9 0-.71-.109-1.473-.272-2.182H12v4.637h6.436c-.317 1.559-1.17 2.766-2.395 3.558L19.834 21Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.277 14.268A7.12 7.12 0 0 1 4.909 12c0-.782.125-1.533.357-2.235L1.24 6.65A11.934 11.934 0 0 0 0 12c0 1.92.445 3.73 1.237 5.335l4.04-3.067Z"
                  />
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
                </svg>
              )}
              <div className="text-left">
                <div className="font-medium">Connect Gmail</div>
<<<<<<< HEAD
                <div className="text-xs text-gray-600">Read-only access to fetch emails</div>
              </div>
            </Button>
            <Button className="justify-start h-14 bg-white/80 border-2 border-gray-300 text-[#004737] hover:border-[#5FFFC1] hover:bg-[#5FFFC1]/10"
              onClick={() => connectEmail("outlook")} disabled={isConnecting || accounts.some(a => a.provider === "outlook")}>
              {isConnecting ? <Loader2 className="h-5 w-5 mr-3 animate-spin" /> : (
                <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24">
                  <path fill="#0078D4" d="M0 0h11.377v11.372H0zm12.623 0H24v11.372H12.623zM0 12.623h11.377V24H0zm12.623 0H24V24H12.623z" />
=======
                <div className="text-xs text-gray-600">
                  Read-only access to fetch emails
                </div>
              </div>
            </Button>
            <Button
              className="justify-start h-14 bg-white/80 border-2 border-gray-300 text-[#004737] hover:border-[#5FFFC1] hover:bg-[#5FFFC1]/10"
              onClick={() => connectEmail("outlook")}
              disabled={isConnecting || accounts.some(a => a.provider === "outlook")}
            >
              {isConnecting ? (
                <Loader2 className="h-5 w-5 mr-3 animate-spin" />
              ) : (
                <svg className="h-5 w-5 mr-3" viewBox="0 0 24 24">
                  <path
                    fill="#0078D4"
                    d="M0 0h11.377v11.372H0zm12.623 0H24v11.372H12.623zM0 12.623h11.377V24H0zm12.623 0H24V24H12.623z"
                  />
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
                </svg>
              )}
              <div className="text-left">
                <div className="font-medium">Connect Outlook</div>
<<<<<<< HEAD
                <div className="text-xs text-gray-600">Read-only access to fetch emails</div>
=======
                <div className="text-xs text-gray-600">
                  Read-only access to fetch emails
                </div>
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
              </div>
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Fetched Emails Dialog */}
      <Dialog open={showEmailsDialog} onOpenChange={setShowEmailsDialog}>
<<<<<<< HEAD
        <DialogContent className="w-[95vw] max-w-2xl max-h-[85vh] overflow-y-auto bg-white border-gray-200 rounded-2xl">
=======
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto bg-white border-gray-200">
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
          <DialogHeader>
            <DialogTitle className="text-[#004737]">Unread Emails</DialogTitle>
            <DialogDescription className="text-gray-700">
              Select emails to generate AI draft replies based on your persona.
            </DialogDescription>
          </DialogHeader>
          {isFetchingEmails ? (
            <div className="py-12 text-center">
              <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-[#5FFFC1]" />
              <p className="text-gray-700">Fetching emails...</p>
            </div>
          ) : fetchedEmails.length === 0 ? (
            <div className="py-12 text-center">
              <Inbox className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-700">No unread emails found</p>
            </div>
          ) : (
            <div className="space-y-3 py-4">
              {fetchedEmails.map(email => (
<<<<<<< HEAD
                <div key={email.id} className="border border-gray-200 rounded-lg p-4 bg-white/80 overflow-hidden">
                  <div className="flex flex-col sm:flex-row items-start sm:justify-between gap-3">
                    <div className="w-full min-w-0">
                      <h4 className="font-medium text-[#004737] break-words line-clamp-2">{email.subject}</h4>
                      <p className="text-sm text-gray-700 break-all">{email.sender}</p>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2 break-words">{email.snippet}</p>
                    </div>
                    <Button size="sm" onClick={() => generateDraft(email)} disabled={isGenerating}
                      className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold w-full sm:w-auto">
                      {isGenerating ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Sparkles className="h-4 w-4 mr-1" />Draft</>}
=======
                <div
                  key={email.id}
                  className="border border-gray-200 rounded-lg p-4 bg-white/80"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium truncate text-[#004737]">
                        {email.subject}
                      </h4>
                      <p className="text-sm text-gray-700">{email.sender}</p>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                        {email.snippet}
                      </p>
                    </div>
                    <Button
                      size="sm"
                      onClick={() => generateDraft(email)}
                      disabled={isGenerating}
                      className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold"
                    >
                      {isGenerating ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-1" />
                          Draft
                        </>
                      )}
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
<<<<<<< HEAD

  </DashboardLayout>
);
=======
    </DashboardLayout>
  );
>>>>>>> 902d23a5784095ef01c117d491bf6ceaec28113e
};

export default EmailDrafts;