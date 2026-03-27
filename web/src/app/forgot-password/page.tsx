"use client";

import Link from "next/link";
import { useState } from "react";
import { apiFetch } from "@/lib/api";

export default function ForgotPasswordPage() {
  const [tenantSlug, setTenantSlug] = useState("demo");
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    setToken(null);
    setLoading(true);
    try {
      const res = await apiFetch<{ message: string; dev_reset_token?: string }>(
        "/auth/forgot-password",
        {
          method: "POST",
          body: JSON.stringify({ tenantSlug, email }),
        },
      );
      setMsg(res.message);
      setToken(res.dev_reset_token ?? null);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Falha ao solicitar recuperação.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">Recuperação de senha</h1>
        <p className="mt-1 text-sm text-slate-500">
          Informe tenant e e-mail para gerar token de redefinição.
        </p>
        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
          <label className="text-sm font-medium text-slate-700">
            Município (slug)
            <input
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={tenantSlug}
              onChange={(e) => setTenantSlug(e.target.value)}
            />
          </label>
          <label className="text-sm font-medium text-slate-700">
            E-mail
            <input
              type="email"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-sky-900 py-2.5 text-sm font-medium text-white hover:bg-sky-800 disabled:opacity-60"
          >
            {loading ? "Enviando…" : "Solicitar recuperação"}
          </button>
        </form>
        {msg && <p className="mt-4 text-sm text-slate-700">{msg}</p>}
        {token && (
          <p className="mt-2 rounded bg-amber-50 p-2 text-xs text-amber-800">
            Token (ambiente de desenvolvimento): <code>{token}</code>
          </p>
        )}
        <p className="mt-5 text-xs">
          <Link href="/reset-password" className="text-sky-800 hover:underline">
            Já tenho token
          </Link>
          {" · "}
          <Link href="/login" className="text-sky-800 hover:underline">
            Voltar ao login
          </Link>
        </p>
      </div>
    </main>
  );
}
