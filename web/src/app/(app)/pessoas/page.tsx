"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { Person } from "@/types/models";

export default function PessoasListPage() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [rows, setRows] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    const path = q.trim() ? `/persons?q=${encodeURIComponent(q.trim())}` : "/persons";
    apiFetch<Person[]>(path)
      .then(setRows)
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- search on mount
  }, []);

  async function remove(id: string, name: string) {
    if (!confirm(`Inativar cadastro de ${name}?`)) return;
    await apiFetch(`/persons/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Pessoas</h1>
          <p className="text-sm text-slate-500">Cadastro municipal (referência CadÚnico).</p>
        </div>
        <Link
          href="/pessoas/novo"
          className="inline-flex justify-center rounded-lg bg-sky-900 px-4 py-2 text-sm font-medium text-white hover:bg-sky-800"
        >
          Nova pessoa
        </Link>
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        <input
          className="min-w-[200px] flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
          placeholder="Buscar por nome, CPF ou NIS"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && load()}
        />
        <button
          type="button"
          onClick={load}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50"
        >
          Buscar
        </button>
      </div>
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Nome</th>
              <th className="px-4 py-3 font-medium">CPF</th>
              <th className="hidden px-4 py-3 font-medium md:table-cell">Cidade</th>
              <th className="px-4 py-3 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  Carregando…
                </td>
              </tr>
            )}
            {!loading &&
              rows.map((p) => (
                <tr key={p.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-medium text-slate-900">{p.fullName}</td>
                  <td className="px-4 py-3 text-slate-600">{p.cpf ?? "—"}</td>
                  <td className="hidden px-4 py-3 text-slate-600 md:table-cell">{p.city ?? "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => router.push(`/pessoas/${p.id}`)}
                      className="text-sky-800 hover:underline"
                    >
                      Editar
                    </button>
                    <span className="mx-2 text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => remove(p.id, p.fullName)}
                      className="text-red-700 hover:underline"
                    >
                      Inativar
                    </button>
                  </td>
                </tr>
              ))}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  Nenhum registro.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
