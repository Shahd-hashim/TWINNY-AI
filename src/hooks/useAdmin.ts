import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export const useAdmin = () => {
  const { user } = useAuth();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (user) {
      supabase
        .from("profiles")
        .select("role")
        .eq("user_id", user.id)
        .single()
        .then(({ data }) => {
          setIsAdmin(data?.role === "admin");
          setIsLoading(false);
        });
    }
  }, [user]);

  return { isAdmin, isLoading };
};
