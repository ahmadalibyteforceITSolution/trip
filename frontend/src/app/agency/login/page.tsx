"use client";

import Link from "next/link";
import { ArrowLeft, Lock } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function AgencyLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Sign-in failed.");
        return;
      }
      router.push("/agency");
      router.refresh();
    } catch {
      setError("Could not reach the authentication server.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="min-h-screen bg-[#0A1D37] flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#9BB5D1] hover:text-[#8FD3FE] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to TripJodo Storefronts
          </Link>
        </div>

        <div className="rounded-2xl bg-[#122B4D] border border-[#C9DDF0]/22 p-8 sm:p-10 shadow-2xl space-y-6 text-[#F2F7FC]">
          <div className="space-y-2 text-center">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#8FD3FE] text-[#0A1D37] flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <p className="tecture-tag text-[#8FD3FE] pt-2">Staff Sign-In</p>
            <h1 className="font-display text-3xl font-normal">Agency Workspace</h1>
            <p className="text-xs text-[#9BB5D1]">
              Publish packages, assign creator storefront picks, review enquiries, and export sales CSV.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8FD3FE] mb-1.5">
                Staff Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="staff@tripjodo.com"
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-[#F2F7FC] placeholder:text-[#9BB5D1] text-sm focus:outline-none focus:border-[#8FD3FE]"
              />
            </div>

            <div>
              <label className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-[#8FD3FE] mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-[#F2F7FC] placeholder:text-[#9BB5D1] text-sm focus:outline-none focus:border-[#8FD3FE]"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-950/60 border border-red-400/40 px-4 py-3 text-xs text-red-200">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="tecture-btn-gold w-full py-3.5 cursor-pointer disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign In to Workspace"}
            </button>
          </form>

          <div className="rounded-xl bg-[#0A1D37]/70 border border-[#C9DDF0]/18 p-3.5 text-[11px] text-[#9BB5D1] space-y-0.5">
            <p className="font-semibold text-[#8FD3FE] uppercase tracking-[0.12em]">
              Demo Staff Login
            </p>
            <p>Email: staff@tripjodo.com</p>
            <p>Password: tripjodo-staff-2026</p>
          </div>
        </div>
      </div>
    </section>
  );
}
