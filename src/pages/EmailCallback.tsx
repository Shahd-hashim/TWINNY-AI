// import { useEffect, useState } from "react";
// import { useNavigate, useSearchParams } from "react-router-dom";
// import { supabase } from "@/integrations/supabase/client";
// import { useToast } from "@/hooks/use-toast";
// import { Loader2 } from "lucide-react";

// const EmailCallback = () => {
//   const [searchParams] = useSearchParams();
//   const navigate = useNavigate();
//   const { toast } = useToast();
//   const [status, setStatus] = useState("Processing...");

//   useEffect(() => {
//     const handleCallback = async () => {
//       const code = searchParams.get("code");
// const state =
//   searchParams.get("state") || localStorage.getItem("email_oauth_provider");
//       const error = searchParams.get("error");

//       if (error) {
//         toast({
//           title: "Connection Failed",
//           description: error,
//           variant: "destructive",
//         });
//         navigate("/email-drafts");
//         return;
//       }

//       if (!code || !state) {
//         toast({
//           title: "Invalid Callback",
//           description: "Missing authorization code or state",
//           variant: "destructive",
//         });
//         navigate("/email-drafts");
//         return;
//       }

//       try {
//         setStatus("Exchanging authorization code...");
        
//         const { data: { session } } = await supabase.auth.getSession();
//         if (!session) {
//           throw new Error("Please sign in first");
//         }

// const redirectUri = `${window.location.origin}/oauth/callback`;
        
//         const response = await fetch(
//           `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/email-oauth`,
//           {
//             method: "POST",
//             headers: {
//               "Content-Type": "application/json",
//               Authorization: `Bearer ${session.access_token}`,
//             },
//             body: JSON.stringify({
//               action: "exchange-code",
//               provider: state,
//               code,
//               redirectUri,
//             }),
//           }
//         );

//         const data = await response.json();
        
//         if (!response.ok) {
//           throw new Error(data.error || "Failed to connect email account");
//         }

//         toast({
//           title: "Email Connected!",
//           description: `Successfully connected ${data.email}`,
//         });
        
//         navigate("/email-drafts");
//       } catch (err) {
//         console.error("Callback error:", err);
//         toast({
//           title: "Connection Failed",
//           description: err instanceof Error ? err.message : "Unknown error",
//           variant: "destructive",
//         });
//         navigate("/email-drafts");
//       }
//     };

//     handleCallback();
//   }, [searchParams, navigate, toast]);

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-background">
//       <div className="text-center">
//         <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
//         <p className="text-muted-foreground">{status}</p>
//       </div>
//     </div>
//   );
// };


// export default EmailCallback;
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

const EmailCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [status, setStatus] = useState("Processing...");

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get("code");
      const stateFromUrl = searchParams.get("state");
      const storedProvider = localStorage.getItem("oauth_provider") || localStorage.getItem("email_oauth_provider");
      const state = stateFromUrl || storedProvider;
      const error = searchParams.get("error");

      if (error) {
        toast({ title: "Connection Failed", description: error, variant: "destructive" });
        navigate("/email-drafts");
        return;
      }

      if (!code || !state) {
        toast({ title: "Invalid Callback", description: "Missing authorization code or state", variant: "destructive" });
        navigate("/email-drafts");
        return;
      }

      const isCalendar = state === "calendar";

      try {
        setStatus(isCalendar ? "Connecting your Google Calendar..." : "Exchanging authorization code...");

        const { data: { session } } = await supabase.auth.getSession();
        if (!session) throw new Error("Please sign in first");

        const redirectUri = `${window.location.origin}/oauth/callback`;
        const functionName = isCalendar ? "calendar-oauth" : "email-oauth";

        const response = await fetch(
          `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/${functionName}`,
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${session.access_token}`,
            },
            body: JSON.stringify({
              action: "exchange-code",
              provider: isCalendar ? "google" : state,
              code,
              redirectUri,
            }),
          }
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || "Failed to connect account");
        }

        // Clear localStorage
        localStorage.removeItem("oauth_provider");
        localStorage.removeItem("email_oauth_provider");

        toast({
          title: isCalendar ? "Calendar Connected! 🎉" : "Email Connected!",
          description: `Successfully connected ${data.email}`,
        });

        navigate(isCalendar ? "/calendar" : "/email-drafts");

      } catch (err) {
        console.error("Callback error:", err);
        toast({
          title: "Connection Failed",
          description: err instanceof Error ? err.message : "Unknown error",
          variant: "destructive",
        });
        navigate(isCalendar ? "/calendar" : "/email-drafts");
      }
    };

    handleCallback();
  }, [searchParams, navigate, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="text-center">
        <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-primary" />
        <p className="text-muted-foreground">{status}</p>
      </div>
    </div>
  );
};

export default EmailCallback;