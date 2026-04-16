import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { 
  Settings as SettingsIcon, 
  Bell, 
  Mail, 
  Brain, 
  Trash2, 
  Loader2, 
  Save,
  Link2,
  User
} from "lucide-react";

import { DashboardLayout } from "@/components/layouts/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

interface TwinSettings {
  auto_draft_emails: boolean;
  suggestions_enabled: boolean;
  notification_frequency: string;
}

interface PersonaProfile {
  formality_score: number;
  tone_level: number;
  positivity: number;
  risk_tolerance: number;
  writing_rhythm: string;
  decision_style: string;
}

interface EmailAccount {
  id: string;
  provider: string;
  email: string;
}

interface UserProfile {
  full_name: string | null;
}

const Settings = () => {
  const { user, session } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [twinSettings, setTwinSettings] = useState<TwinSettings>({
    auto_draft_emails: false,
    suggestions_enabled: true,
    notification_frequency: "daily",
  });
  const [personaProfile, setPersonaProfile] = useState<PersonaProfile>({
    formality_score: 50,
    tone_level: 50,
    positivity: 50,
    risk_tolerance: 50,
    writing_rhythm: "moderate",
    decision_style: "balanced",
  });
  const [emailAccounts, setEmailAccounts] = useState<EmailAccount[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>({ full_name: null });
  const [isConnecting, setIsConnecting] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      loadSettings();
    }
  }, [user]);

  const loadSettings = async () => {
    setIsLoading(true);
    try {
      // Load twin settings
      const { data: settings, error: settingsError } = await supabase
        .from("twin_settings")
        .select("*")
        .eq("user_id", user!.id)
        .single();

      if (settingsError && settingsError.code !== "PGRST116") {
        throw settingsError;
      }

      if (settings) {
        setTwinSettings({
          auto_draft_emails: settings.auto_draft_emails ?? false,
          suggestions_enabled: settings.suggestions_enabled ?? true,
          notification_frequency: settings.notification_frequency ?? "daily",
        });
      }

      // Load persona profile
      const { data: persona, error: personaError } = await supabase
        .from("persona_profiles")
        .select("*")
        .eq("user_id", user!.id)
        .single();

      if (personaError && personaError.code !== "PGRST116") {
        throw personaError;
      }

      if (persona) {
        setPersonaProfile({
          formality_score: persona.formality_score ?? 50,
          tone_level: persona.tone_level ?? 50,
          positivity: persona.positivity ?? 50,
          risk_tolerance: persona.risk_tolerance ?? 50,
          writing_rhythm: persona.writing_rhythm ?? "moderate",
          decision_style: persona.decision_style ?? "balanced",
        });
      }

      // Load email accounts
      const { data: accounts, error: accountsError } = await supabase
        .from("email_accounts")
        .select("id, provider, email")
        .eq("user_id", user!.id);

      if (accountsError) throw accountsError;
      setEmailAccounts(accounts || []);

      // Load user profile
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("user_id", user!.id)
        .single();

      if (profileError && profileError.code !== "PGRST116") {
        throw profileError;
      }

      if (profile) {
        setUserProfile({ full_name: profile.full_name });
      }
    } catch (err) {
      console.error("Error loading settings:", err);
      toast({
        title: "Error",
        description: "Failed to load settings",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      // Save twin settings
      const { error: settingsError } = await supabase
        .from("twin_settings")
        .upsert({
          user_id: user!.id,
          auto_draft_emails: twinSettings.auto_draft_emails,
          suggestions_enabled: twinSettings.suggestions_enabled,
          notification_frequency: twinSettings.notification_frequency,
        }, { onConflict: "user_id" });

      if (settingsError) throw settingsError;

      // Save persona profile
      const { error: personaError } = await supabase
        .from("persona_profiles")
        .upsert({
          user_id: user!.id,
          formality_score: personaProfile.formality_score,
          tone_level: personaProfile.tone_level,
          positivity: personaProfile.positivity,
          risk_tolerance: personaProfile.risk_tolerance,
          writing_rhythm: personaProfile.writing_rhythm,
          decision_style: personaProfile.decision_style,
        }, { onConflict: "user_id" });

      if (personaError) throw personaError;

      // Save user profile
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          user_id: user!.id,
          full_name: userProfile.full_name,
        }, { onConflict: "user_id" });

      if (profileError) throw profileError;

      toast({
        title: "Settings Saved",
        description: "Your preferences have been updated.",
      });
    } catch (err) {
      console.error("Error saving settings:", err);
      toast({
        title: "Error",
        description: "Failed to save settings",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const connectEmail = async (provider: "gmail" | "outlook") => {
    if (!session) return;
    
    setIsConnecting(true);
    try {
      const redirectUri = `${window.location.origin}/email-callback`;
      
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

      const authUrl = new URL(data.authUrl);
      authUrl.searchParams.set("state", provider);
      
      window.location.href = authUrl.toString();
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

  const disconnectAccount = async (accountId: string) => {
    try {
      const { error } = await supabase
        .from("email_accounts")
        .delete()
        .eq("id", accountId);

      if (error) throw error;

      setEmailAccounts(prev => prev.filter(a => a.id !== accountId));
      toast({
        title: "Account Disconnected",
        description: "Email account has been removed.",
      });
    } catch (err) {
      console.error("Disconnect error:", err);
      toast({
        title: "Error",
        description: "Failed to disconnect account",
        variant: "destructive",
      });
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-[50vh]">
          <Loader2 className="h-8 w-8 animate-spin text-gray-600" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div>
            <h1 className="font-display text-3xl font-bold mb-2 text-[#004737]">Settings</h1>
            <p className="text-gray-700">
              Customize your digital twin's behavior and preferences
            </p>
          </div>
          <Button 
            onClick={saveSettings} 
            disabled={isSaving}
            className="bg-[#5FFFC1] hover:bg-[#4de6ad] text-[#004737] font-bold"
          >
            {isSaving ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Save className="h-4 w-4 mr-2" />
            )}
            Save Changes
          </Button>
        </motion.div>

        {/* Profile Settings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
        >
          <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-md">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#5FFFC1]/20 flex items-center justify-center">
                  <User className="h-5 w-5 text-[#004737]" />
                </div>
                <div>
                  <CardTitle className="text-[#004737]">Profile</CardTitle>
                  <CardDescription className="text-gray-700">Your personal information</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName" className="text-[#004737]">Full Name</Label>
                <Input
                  id="fullName"
                  value={userProfile.full_name || ""}
                  onChange={(e) => setUserProfile({ ...userProfile, full_name: e.target.value })}
                  placeholder="Enter your full name"
                  className="border-gray-300 text-gray-800"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-[#004737]">Email</Label>
                <Input value={user?.email || ""} disabled className="bg-gray-100 border-gray-300 text-gray-700" />
                <p className="text-xs text-gray-600">Email cannot be changed</p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Twin Behavior */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-md">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#5FFFC1]/20 flex items-center justify-center">
                  <Brain className="h-5 w-5 text-[#004737]" />
                </div>
                <div>
                  <CardTitle className="text-[#004737]">Twin Behavior</CardTitle>
                  <CardDescription className="text-gray-700">Control how your AI twin operates</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-[#004737]">Auto-Draft Emails</Label>
                  <p className="text-sm text-gray-700">
                    Automatically generate draft replies for incoming emails
                  </p>
                </div>
                <Switch
                  checked={twinSettings.auto_draft_emails}
                  onCheckedChange={(checked) => 
                    setTwinSettings(prev => ({ ...prev, auto_draft_emails: checked }))
                  }
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-[#004737]">Smart Suggestions</Label>
                  <p className="text-sm text-gray-700">
                    Show AI suggestions in chat and dashboard
                  </p>
                </div>
                <Switch
                  checked={twinSettings.suggestions_enabled}
                  onCheckedChange={(checked) => 
                    setTwinSettings(prev => ({ ...prev, suggestions_enabled: checked }))
                  }
                />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Tone Preferences */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-md">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#5FFFC1]/20 flex items-center justify-center">
                  <SettingsIcon className="h-5 w-5 text-[#004737]" />
                </div>
                <div>
                  <CardTitle className="text-[#004737]">Tone Preferences</CardTitle>
                  <CardDescription className="text-gray-700">Fine-tune your twin's communication style</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-[#004737]">Formality</Label>
                  <span className="text-sm text-gray-700">
                    {personaProfile.formality_score < 30 ? "Casual" : 
                     personaProfile.formality_score > 70 ? "Formal" : "Balanced"}
                  </span>
                </div>
                <Slider
                  value={[personaProfile.formality_score]}
                  onValueChange={([value]) => 
                    setPersonaProfile(prev => ({ ...prev, formality_score: value }))
                  }
                  max={100}
                  step={1}
                />
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Casual</span>
                  <span>Formal</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-[#004737]">Tone</Label>
                  <span className="text-sm text-gray-700">
                    {personaProfile.tone_level < 30 ? "Reserved" : 
                     personaProfile.tone_level > 70 ? "Expressive" : "Neutral"}
                  </span>
                </div>
                <Slider
                  value={[personaProfile.tone_level]}
                  onValueChange={([value]) => 
                    setPersonaProfile(prev => ({ ...prev, tone_level: value }))
                  }
                  max={100}
                  step={1}
                />
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Reserved</span>
                  <span>Expressive</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-[#004737]">Positivity</Label>
                  <span className="text-sm text-gray-700">
                    {personaProfile.positivity < 30 ? "Realistic" : 
                     personaProfile.positivity > 70 ? "Optimistic" : "Balanced"}
                  </span>
                </div>
                <Slider
                  value={[personaProfile.positivity]}
                  onValueChange={([value]) => 
                    setPersonaProfile(prev => ({ ...prev, positivity: value }))
                  }
                  max={100}
                  step={1}
                />
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Realistic</span>
                  <span>Optimistic</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Label className="text-[#004737]">Directness</Label>
                  <span className="text-sm text-gray-700">
                    {personaProfile.risk_tolerance < 30 ? "Diplomatic" : 
                     personaProfile.risk_tolerance > 70 ? "Direct" : "Balanced"}
                  </span>
                </div>
                <Slider
                  value={[personaProfile.risk_tolerance]}
                  onValueChange={([value]) => 
                    setPersonaProfile(prev => ({ ...prev, risk_tolerance: value }))
                  }
                  max={100}
                  step={1}
                />
                <div className="flex justify-between text-xs text-gray-600">
                  <span>Diplomatic</span>
                  <span>Direct</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-[#004737]">Writing Rhythm</Label>
                  <Select
                    value={personaProfile.writing_rhythm}
                    onValueChange={(value) => 
                      setPersonaProfile(prev => ({ ...prev, writing_rhythm: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="concise">Concise</SelectItem>
                      <SelectItem value="moderate">Moderate</SelectItem>
                      <SelectItem value="elaborate">Elaborate</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-[#004737]">Decision Style</Label>
                  <Select
                    value={personaProfile.decision_style}
                    onValueChange={(value) => 
                      setPersonaProfile(prev => ({ ...prev, decision_style: value }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="analytical">Analytical</SelectItem>
                      <SelectItem value="balanced">Balanced</SelectItem>
                      <SelectItem value="intuitive">Intuitive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Notifications */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-md">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#5FFFC1]/20 flex items-center justify-center">
                  <Bell className="h-5 w-5 text-[#004737]" />
                </div>
                <div>
                  <CardTitle className="text-[#004737]">Notifications</CardTitle>
                  <CardDescription className="text-gray-700">Manage how you receive updates</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label className="text-[#004737]">Notification Frequency</Label>
                <Select
                  value={twinSettings.notification_frequency}
                  onValueChange={(value) => 
                    setTwinSettings(prev => ({ ...prev, notification_frequency: value }))
                  }
                >
                  <SelectTrigger className="w-full sm:w-64">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="realtime">Real-time</SelectItem>
                    <SelectItem value="hourly">Hourly Digest</SelectItem>
                    <SelectItem value="daily">Daily Digest</SelectItem>
                    <SelectItem value="weekly">Weekly Summary</SelectItem>
                    <SelectItem value="off">Off</SelectItem>
                  </SelectContent>
                </Select>
                <p className="text-sm text-gray-700">
                  How often you want to be notified about pending approvals and suggestions
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Email Integrations */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
        >
          <Card className="bg-white/80 backdrop-blur-sm border border-gray-200 shadow-md">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#5FFFC1]/20 flex items-center justify-center">
                  <Mail className="h-5 w-5 text-[#004737]" />
                </div>
                <div>
                  <CardTitle className="text-[#004737]">Email Integrations</CardTitle>
                  <CardDescription className="text-gray-700">Connect your email accounts for AI-powered drafts</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {emailAccounts.length > 0 && (
                <div className="space-y-3">
                  <Label className="text-[#004737]">Connected Accounts</Label>
                  {emailAccounts.map((account) => (
                    <div
                      key={account.id}
                      className="flex items-center justify-between p-3 bg-gray-100/80 rounded-xl"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#5FFFC1]/20">
                          <Mail className="h-4 w-4 text-[#004737]" />
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[#004737]">{account.email}</p>
                          <p className="text-xs text-gray-600 capitalize">{account.provider}</p>
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => disconnectAccount(account.id)}
                        className="text-red-500 hover:text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-3">
                <Label className="text-[#004737]">Connect New Account</Label>
                <div className="flex flex-wrap gap-3">
                  <Button
                    onClick={() => connectEmail("gmail")}
                    disabled={isConnecting}
                    className="bg-white/80 border-2 border-[#5FFFC1] text-[#004737] hover:bg-[#5FFFC1]/10 font-semibold"
                  >
                    {isConnecting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Link2 className="h-4 w-4 mr-2" />
                    )}
                    Connect Gmail
                  </Button>
                  <Button
                    onClick={() => connectEmail("outlook")}
                    disabled={isConnecting}
                    className="bg-white/80 border-2 border-[#5FFFC1] text-[#004737] hover:bg-[#5FFFC1]/10 font-semibold"
                  >
                    {isConnecting ? (
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                      <Link2 className="h-4 w-4 mr-2" />
                    )}
                    Connect Outlook
                  </Button>
                </div>
                <p className="text-sm text-gray-700">
                  Grant read and send access to enable AI-powered email drafts
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </DashboardLayout>
  );
};

export default Settings;