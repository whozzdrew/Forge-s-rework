"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Sign in failed.");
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
      <div style={{ width: "100%", maxWidth: 420 }} className="page-enter">
        <div style={{ marginBottom: 24 }}>
          <Link href="/" style={{ fontSize: 13, color: "var(--text-muted)" }}>
            ← Back to Forge
          </Link>
        </div>

        <div className="surface-card" style={{ padding: 32 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: "var(--radius-sm)",
                background: "rgba(229, 107, 46, 0.14)",
                border: "1px solid rgba(229, 107, 46, 0.35)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "var(--accent)",
              }}
            >
              <Lock size={16} />
            </div>
            <div>
              <h1 className="h3" style={{ fontSize: "1.15rem" }}>
                Forge Admin Console
              </h1>
              <div className="mono" style={{ fontSize: 11, color: "var(--text-muted)" }}>
                AUTHENTICATED ACCESS ONLY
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
                className="input"
                required
                autoComplete="email"
                placeholder="admin@forgeapi.org"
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
                className="input"
                required
                autoComplete="current-password"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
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
              {loading ? "Signing in..." : "Sign in to Dashboard"}
              <ArrowRight size={15} className="arrow-right" />
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
