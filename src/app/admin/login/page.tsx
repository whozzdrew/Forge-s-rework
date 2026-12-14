"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, KeyRound, ShieldAlert } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accessKey, setAccessKey] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, accessKey }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
        background: "var(--bg)",
      }}
    >
      <div style={{ width: "100%", maxWidth: 430 }} className="page-enter">
        <div style={{ marginBottom: 22 }}>
          <Link href="/" style={{ fontSize: 13, color: "var(--text-muted)" }}>
            ← Back to Forge
          </Link>
        </div>

        <div className="contact-studio-card" style={{ padding: 34 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: "rgba(255, 255, 255, 0.06)",
                border: "1px solid rgba(255, 255, 255, 0.14)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#f5f5f7",
              }}
            >
              <ShieldAlert size={17} />
            </div>
            <div>
              <h1 className="h3" style={{ fontSize: "1.18rem" }}>
                Forge Admin Console
              </h1>
              <div className="mono" style={{ fontSize: 10.5, color: "var(--text-muted)" }}>
                PROTECTED · HMAC + 3-FACTOR VERIFICATION
              </div>
            </div>
          </div>

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div className="field-group">
              <label htmlFor="admin-email" className="field-label">
                Administrator Email
              </label>
              <input
                id="admin-email"
                type="email"
                className="input studio-input"
                required
                autoComplete="email"
                placeholder="admin@yourdomain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label htmlFor="admin-password" className="field-label">
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                className="input studio-input"
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            <div className="field-group">
              <label
                htmlFor="admin-access-key"
                className="field-label"
                style={{ display: "flex", alignItems: "center", gap: 6 }}
              >
                <KeyRound size={12} />
                Security Access Key
              </label>
              <input
                id="admin-access-key"
                type="password"
                className="input studio-input mono"
                autoComplete="off"
                placeholder="Required when ADMIN_ACCESS_KEY is set"
                value={accessKey}
                onChange={(e) => setAccessKey(e.target.value)}
              />
            </div>

            {error && (
              <div className="alert alert-error" role="alert">
                {error}
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
              style={{ marginTop: 6, width: "100%" }}
            >
              {loading ? "Verifying credentials..." : "Authenticate"}
              <ArrowRight size={15} className="arrow-right" />
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
