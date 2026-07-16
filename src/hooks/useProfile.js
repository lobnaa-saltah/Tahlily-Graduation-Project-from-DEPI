import { useEffect, useState } from "react";
import { supabase } from "../supabase";

export function useProfile() {
  const [profile, setProfile] = useState(null);
  const [userId, setUserId] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    supabase.auth.getUser().then(async ({ data }) => {
      const user = data.user;
      if (!user) {
        if (active) setLoading(false);
        return;
      }

      if (active) setUserId(user.id);

      const { data: row } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (active) {
        // Role comes exclusively from the DB — never from user input or metadata
        const dbRole = row?.role ?? null;
        setRole(dbRole);
        setProfile({
          ...row,
          full_name: row?.full_name || user.user_metadata?.full_name || null,
          phone: row?.phone || user.user_metadata?.phone || null,
          id: user.id,
          email: user.email,
        });
        setLoading(false);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  return { profile, userId, role, loading, setProfile };
}
