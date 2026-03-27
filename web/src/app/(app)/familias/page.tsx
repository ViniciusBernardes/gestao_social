"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { Family } from "@/types/models";

export default function FamiliasListPage() {
  const router = useRouter();
  const [rows, setRows] = useState<Family[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    apiFetch<Family[]>("/families")
      .then(setRows)
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id: string) {
    if (!confirm("Excluir esta família? Atendimentos vinculados serão desassociados.")) return;
    await apiFetch(`/families/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Famílias</h1>
          <p className="text-sm text-slate-500">Grupo familiar e indicadores de vulnerabilidade.</p>
        </div>
        <Link
          href="/familias/novo"
          className="inline-flex justify-center rounded-lg bg-sky-900 px-4 py-2 text-sm font-medium text-white hover:bg-sky-800"
        >
          Nova família
        </Link>
      </div>
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Código</th>
              <th className="px-4 py-3 font-medium">Membros</th>
              <th className="px-4 py-3 font-medium">Renda</th>
              <th className="px-4 py-3 font-medium">Vulnerabilidade</th>
              <th className="px-4 py-3 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Carregando…
                </td>
              </tr>
            )}
            {!loading &&
              rows.map((f) => (
                <tr key={f.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-medium text-slate-900">{f.familyCode ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{f.members?.length ?? 0}</td>
                  <td className="px-4 py-3 text-slate-600">
                    {f.monthlyIncome != null ? `R$ ${Number(f.monthlyIncome).toFixed(2)}` : "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{f.vulnerabilityScore ?? "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => router.push(`/familias/${f.id}`)}
                      className="text-sky-800 hover:underline"
                    >
                      Editar
                    </button>
                    <span className="mx-2 text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => remove(f.id)}
                      className="text-red-700 hover:underline"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Nenhuma família cadastrada.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
