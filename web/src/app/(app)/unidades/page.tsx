"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { OrganizationalUnit } from "@/types/models";

const labels: Record<string, string> = { CRAS: "CRAS", CREAS: "CREAS", OUTRO: "Outro" };

export default function UnidadesListPage() {
  const router = useRouter();
  const [rows, setRows] = useState<OrganizationalUnit[]>([]);
  const [loading, setLoading] = useState(true);
  const [includeInactive, setIncludeInactive] = useState(false);

  function load() {
    setLoading(true);
    const q = includeInactive ? "?includeInactive=true" : "";
    apiFetch<OrganizationalUnit[]>(`/units${q}`)
      .then(setRows)
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- recarrega ao alternar filtro
  }, [includeInactive]);

  async function remove(id: string, name: string) {
    if (!confirm(`Inativar unidade "${name}"?`)) return;
    await apiFetch(`/units/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Unidades (CRAS / CREAS)</h1>
          <p className="text-sm text-slate-500">Estrutura física do SUAS municipal.</p>
        </div>
        <Link
          href="/unidades/novo"
          className="inline-flex justify-center rounded-lg bg-sky-900 px-4 py-2 text-sm font-medium text-white hover:bg-sky-800"
        >
          Nova unidade
        </Link>
      </div>
      <label className="mt-4 flex items-center gap-2 text-sm text-slate-600">
        <input
          type="checkbox"
          checked={includeInactive}
          onChange={(e) => setIncludeInactive(e.target.checked)}
        />
        Mostrar inativas
      </label>
      <div className="mt-4 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Nome</th>
              <th className="px-4 py-3 font-medium">Tipo</th>
              <th className="hidden px-4 py-3 font-medium md:table-cell">Endereço</th>
              <th className="px-4 py-3 font-medium">Situação</th>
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
              rows.map((u) => (
                <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                  <td className="px-4 py-3 font-medium text-slate-900">{u.name}</td>
                  <td className="px-4 py-3 text-slate-600">{labels[u.type] ?? u.type}</td>
                  <td className="hidden max-w-xs truncate px-4 py-3 text-slate-600 md:table-cell">
                    {u.address ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{u.isActive ? "Ativa" : "Inativa"}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => router.push(`/unidades/${u.id}`)}
                      className="text-sky-800 hover:underline"
                    >
                      Editar
                    </button>
                    {u.isActive && (
                      <>
                        <span className="mx-2 text-slate-300">|</span>
                        <button
                          type="button"
                          onClick={() => remove(u.id, u.name)}
                          className="text-red-700 hover:underline"
                        >
                          Inativar
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Nenhuma unidade.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
