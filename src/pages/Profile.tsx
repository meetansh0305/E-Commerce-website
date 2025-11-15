import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export default function ProfilePage() {
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<any>({ full_name: "", phone: "", state: "", city: "" });
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data: authData } = await supabase.auth.getUser();
      const user = authData?.user;
      if (!user) {
        setUserId(null);
        return;
      }
      setUserId(user.id);

      // fetch profile
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, phone, state, city, email, balance_grams")
        .eq("id", user.id)
        .single();

      if (error) {
        console.warn("Profile fetch error (may be first-time):", error);
        // leave blank (first time user). But create a row on save.
        return;
      }
      setProfile({
        full_name: data.full_name ?? "",
        phone: data.phone ?? "",
        state: data.state ?? "",
        city: data.city ?? "",
        email: data.email ?? "",
        balance_grams: data.balance_grams ?? 0,
      });
    })();
  }, []);

  const save = async () => {
    if (!userId) {
      alert("Please log in first.");
      return;
    }
    setLoading(true);
    try {
      // Upsert profile row (insert or update)
      const payload = {
        id: userId,
        full_name: profile.full_name,
        phone: profile.phone,
        state: profile.state,
        city: profile.city,
        email: profile.email ?? undefined,
      };
      const { data, error } = await supabase.from("profiles").upsert(payload).select().single();

      if (error) {
        console.error("Profile save error:", error);
        alert("Error saving profile. See console for details.");
        return;
      }
      alert("✅ Profile saved");
      console.log("Profile saved:", data);
    } catch (e) {
      console.error("Unexpected profile save error", e);
      alert("Unexpected error. Check console.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ padding: 12 }}>
      <h2>My Profile</h2>

      <div className="card" style={{ maxWidth: 720 }}>
        <label style={{ display: "block", marginBottom: 8 }}>
          Full name
          <input className="input" value={profile.full_name} onChange={(e)=>setProfile({...profile, full_name: e.target.value})} />
        </label>

        <label style={{ display: "block", marginBottom: 8 }}>
          Phone
          <input className="input" value={profile.phone} onChange={(e)=>setProfile({...profile, phone: e.target.value})} />
        </label>

        <label style={{ display: "block", marginBottom: 8 }}>
          State
          <input className="input" value={profile.state} onChange={(e)=>setProfile({...profile, state: e.target.value})} />
        </label>

        <label style={{ display: "block", marginBottom: 8 }}>
          City
          <input className="input" value={profile.city} onChange={(e)=>setProfile({...profile, city: e.target.value})} />
        </label>

        <label style={{ display: "block", marginBottom: 8 }}>
          Email (optional)
          <input className="input" value={profile.email ?? ""} onChange={(e)=>setProfile({...profile, email: e.target.value})} />
        </label>

        <div style={{ marginTop: 12 }}>
          <button className="btn primary" onClick={save} disabled={loading}>{loading ? "Saving..." : "Save profile"}</button>
        </div>
      </div>
    </div>
  );
}
