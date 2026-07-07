"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { User, Image as ImageIcon, Save, LogOut } from "lucide-react";

export default function Profile() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [formData, setFormData] = useState({ name: "", photo_url: "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
      return;
    }
    
    const parsed = JSON.parse(storedUser);
    setUser(parsed);
    setFormData({
      name: parsed.name || "",
      photo_url: parsed.photo_url || ""
    });
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
      const res = await fetch(`${API_BASE}/v1/users/profile/${user.user_id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error("Failed to update profile");
      }

      const updatedUser = await res.json();
      
      // Update local storage
      const newStorageUser = { ...user, ...updatedUser };
      localStorage.setItem("user", JSON.stringify(newStorageUser));
      setUser(newStorageUser);
      
      setMessage({ type: "success", text: "Profile coordinates updated successfully." });
      
      // Trigger navbar reflection
      router.refresh();
    } catch (err: any) {
      setMessage({ type: "error", text: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    router.push("/");
    router.refresh();
  };

  if (!user) return null;

  return (
    <div className="min-h-screen pt-32 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-4xl font-bold mb-8 text-white tracking-tight glow-text-cyan">
          Operator Profile
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Identity Card */}
          <div className="md:col-span-1">
            <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col items-center text-center">
              <div className="w-32 h-32 rounded-full mb-4 bg-zinc-900 border-2 border-cyber-blue flex items-center justify-center overflow-hidden glow-box-cyan relative group">
                {formData.photo_url ? (
                  <img src={formData.photo_url} alt="Avatar" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-12 h-12 text-zinc-600" />
                )}
                <div className="absolute inset-0 bg-black/50 hidden group-hover:flex items-center justify-center transition-all">
                   <span className="text-xs font-mono text-cyan-400">AVATAR</span>
                </div>
              </div>
              <h2 className="text-xl font-bold text-white mb-1">{user.name}</h2>
              <p className="text-sm text-zinc-400 font-mono mb-6">{user.email}</p>
              
              <div className="w-full px-4 py-2 bg-black/40 rounded-lg border border-zinc-800 text-left mb-6">
                <p className="text-xs text-zinc-500 uppercase tracking-widest mb-1">Clearance Tier</p>
                <p className="text-sm font-medium text-electric-purple mix-blend-screen">{user.tier || "FREE"}</p>
              </div>

              <button 
                onClick={handleLogout}
                className="flex items-center justify-center p-3 gap-2 w-full text-red-400 hover:text-red-300 hover:bg-red-400/10 rounded-lg transition-colors text-sm font-medium"
              >
                <LogOut className="w-4 h-4" />
                Diconnect Session
              </button>
            </div>
          </div>

          {/* Settings Form */}
          <div className="md:col-span-2">
            <form onSubmit={handleSubmit} className="glass-panel p-8 rounded-2xl border border-white/5 relative overflow-hidden">
               <div className="absolute top-0 right-0 w-32 h-32 bg-electric-purple/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
               
              <h3 className="text-xl font-semibold text-white mb-6 flex items-center gap-2">
                <Save className="w-5 h-5 text-cyber-blue" />
                Configuration Params
              </h3>

              {message.text && (
                <div className={`mb-6 p-4 rounded-lg border ${
                  message.type === 'error' 
                    ? 'bg-red-500/10 border-red-500/50 text-red-400' 
                    : 'bg-emerald-500/10 border-emerald-500/50 text-emerald-400'
                } text-sm`}>
                  {message.text}
                </div>
              )}

              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2 font-mono">
                    OPERATOR_NAME
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-5 h-5" />
                    <input
                      type="text"
                      className="w-full bg-black/50 border border-zinc-700 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-cyber-blue focus:ring-1 focus:ring-cyber-blue transition-all"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-zinc-400 mb-2 font-mono">
                    AVATAR_REMOTE_URL
                  </label>
                  <div className="relative">
                    <ImageIcon className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500 w-5 h-5" />
                    <input
                      type="url"
                      placeholder="https://example.com/photo.jpg"
                      className="w-full bg-black/50 border border-zinc-700 rounded-lg py-3 pl-10 pr-4 text-white focus:outline-none focus:border-cyber-blue focus:ring-1 focus:ring-cyber-blue transition-all"
                      value={formData.photo_url}
                      onChange={(e) => setFormData({ ...formData, photo_url: e.target.value })}
                    />
                  </div>
                  <p className="mt-2 text-xs text-zinc-500">Provide an external HTTPS URL to an image file.</p>
                </div>
              </div>

              <div className="mt-8 flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="py-3 px-8 bg-gradient-to-r from-electric-purple to-cyber-blue text-white font-bold rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 shadow-[0_0_15px_rgba(34,211,238,0.3)] flex items-center gap-2"
                >
                  {loading ? "SAVING..." : "OVERRIDE CONFIG"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
