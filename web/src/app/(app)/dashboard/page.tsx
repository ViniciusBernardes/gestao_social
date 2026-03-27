"use client";

import { useEffect, useState } from "react";
import { apiFetch } from "@/lib/api";

type Indicators = {
  periodo: { de: string; ate: string };
  rma: {
    familias: number;
    pessoas: number;
    atendimentos_no_periodo: number;
    concessoes_beneficio_no_periodo: number;
    familias_com_indicador_vulnerabilidade: number;
  };
};

export default function DashboardPage() {
  const [data, setData] = useState<Indicators | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Indicators>("/dashboard/indicadores")
      .then(setData)
      .catch(() => setErr("Não foi possível carregar os indicadores."));
  }, []);

  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">Indicadores (referência RMA)</h1>
      <p className="mt-1 text-sm text-slate-500">Resumo operacional do período configurado na API.</p>
      {err && <p className="mt-4 rounded-lg bg-red-50 p-4 text-red-800">{err}</p>}
      {!data && !err && <p className="mt-6 text-slate-600">Carregando…</p>}
      {data && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Metric label="Famílias" value={data.rma.familias} />
          <Metric label="Pessoas (ativas)" value={data.rma.pessoas} />
          <Metric label="Atendimentos (período)" value={data.rma.atendimentos_no_periodo} />
          <Metric label="Concessões de benefício" value={data.rma.concessoes_beneficio_no_periodo} />
          <Metric label="Famílias c/ vulnerabilidade" value={data.rma.familias_com_indicador_vulnerabilidade} />
          <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-sm">
            <p className="font-medium text-slate-800">Período</p>
            <p className="mt-1">
              {new Date(data.periodo.de).toLocaleDateString("pt-BR")} —{" "}
              {new Date(data.periodo.ate).toLocaleDateString("pt-BR")}
            </p>
            <p className="mt-3 text-xs">
              Documentação da API: <code className="rounded bg-slate-100 px-1">/api/docs</code>
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-3xl font-semibold tabular-nums text-slate-900">{value}</p>
    </div>
  );
}
