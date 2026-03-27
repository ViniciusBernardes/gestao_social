"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";
import type { ServiceRecord } from "@/types/models";

export default function AtendimentosListPage() {
  const router = useRouter();
  const [rows, setRows] = useState<ServiceRecord[]>([]);
  const [loading, setLoading] = useState(true);

  function load() {
    setLoading(true);
    apiFetch<ServiceRecord[]>("/atendimentos")
      .then(setRows)
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id: string) {
    if (!confirm("Excluir este atendimento permanentemente?")) return;
    await apiFetch(`/atendimentos/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Atendimentos</h1>
          <p className="text-sm text-slate-500">Registros socioassistenciais e encaminhamentos.</p>
        </div>
        <Link
          href="/atendimentos/novo"
          className="inline-flex justify-center rounded-lg bg-sky-900 px-4 py-2 text-sm font-medium text-white hover:bg-sky-800"
        >
          Novo atendimento
        </Link>
      </div>
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
            <tr>
              <th className="px-4 py-3 font-medium">Data</th>
              <th className="px-4 py-3 font-medium">Tipo</th>
              <th className="px-4 py-3 font-medium">Beneficiário</th>
              <th className="hidden px-4 py-3 font-medium lg:table-cell">Unidade</th>
              <th className="px-4 py-3 font-medium">Sigilo</th>
              <th className="px-4 py-3 font-medium text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {loading && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Carregando…
                </td>
              </tr>
            )}
            {!loading &&
              rows.map((r) => (
                <tr key={r.id} className="border-b border-slate-100 hover:bg-slate-50/80">
                  <td className="whitespace-nowrap px-4 py-3 text-slate-600">
                    {new Date(r.occurredAt).toLocaleString("pt-BR")}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">{r.type}</td>
                  <td className="px-4 py-3 text-slate-600">{r.beneficiary?.fullName ?? "—"}</td>
                  <td className="hidden px-4 py-3 text-slate-600 lg:table-cell">{r.unit?.name ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{r.isConfidential ? "Sim" : "Não"}</td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      onClick={() => router.push(`/atendimentos/${r.id}`)}
                      className="text-sky-800 hover:underline"
                    >
                      Abrir
                    </button>
                    <span className="mx-2 text-slate-300">|</span>
                    <button
                      type="button"
                      onClick={() => remove(r.id)}
                      className="text-red-700 hover:underline"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))}
            {!loading && rows.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                  Nenhum atendimento.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
