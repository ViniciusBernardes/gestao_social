"use client";

import Link from "next/link";
import { useState } from "react";
import { apiFetch } from "@/lib/api";

export default function ResetPasswordPage() {
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ message: string }>("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify({ token, newPassword }),
      });
      setMsg(res.message);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Falha ao redefinir senha.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">Definir nova senha</h1>
        <p className="mt-1 text-sm text-slate-500">Use o token recebido na recuperação.</p>
        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
          <label className="text-sm font-medium text-slate-700">
            Token
            <input
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            Nova senha
            <input
              type="password"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-sky-900 py-2.5 text-sm font-medium text-white hover:bg-sky-800 disabled:opacity-60"
          >
            {loading ? "Salvando…" : "Redefinir senha"}
          </button>
        </form>
        {msg && <p className="mt-4 text-sm text-slate-700">{msg}</p>}
        <p className="mt-5 text-xs">
          <Link href="/login" className="text-sky-800 hover:underline">
            Voltar ao login
          </Link>
        </p>
      </div>
    </main>
  );
}
