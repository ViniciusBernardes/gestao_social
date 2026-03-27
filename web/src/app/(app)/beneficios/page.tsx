"use client";

import { useEffect, useState } from "react";
import { Field, Input } from "@/components/ui/FormControls";
import { apiFetch } from "@/lib/api";
import type { BenefitType, Person } from "@/types/models";

type Grant = {
  id: string;
  quantity: number;
  grantedAt: string;
  person: Person;
  benefitType: { id: string; name: string };
};

export default function BeneficiosPage() {
  const [types, setTypes] = useState<BenefitType[]>([]);
  const [grants, setGrants] = useState<Grant[]>([]);
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);

  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newUnit, setNewUnit] = useState("UN");

  const [grantTypeId, setGrantTypeId] = useState("");
  const [grantPersonId, setGrantPersonId] = useState("");
  const [grantQty, setGrantQty] = useState("1");

  const [stockId, setStockId] = useState("");
  const [stockQty, setStockQty] = useState("");

  function load() {
    setLoading(true);
    Promise.all([
      apiFetch<BenefitType[]>("/beneficios/tipos"),
      apiFetch<Grant[]>("/beneficios/concessoes"),
      apiFetch<Person[]>("/persons"),
    ])
      .then(([t, g, p]) => {
        setTypes(t);
        setGrants(g);
        setPersons(p);
        if (t.length && !grantTypeId) setGrantTypeId(t[0].id);
        if (t.length && !stockId) setStockId(t[0].id);
      })
      .catch(() => setErr("Falha ao carregar benefícios."))
      .finally(() => setLoading(false));
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- carga inicial
  }, []);

  async function createType(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) return;
    await apiFetch("/beneficios/tipos", {
      method: "POST",
      body: JSON.stringify({ name: newName, description: newDesc || undefined, unit: newUnit || undefined }),
    });
    setNewName("");
    setNewDesc("");
    load();
  }

  async function grantBenefit(e: React.FormEvent) {
    e.preventDefault();
    if (!grantTypeId || !grantPersonId) return;
    await apiFetch("/beneficios/conceder", {
      method: "POST",
      body: JSON.stringify({
        benefitTypeId: grantTypeId,
        personId: grantPersonId,
        quantity: grantQty ? parseInt(grantQty, 10) : 1,
      }),
    });
    load();
  }

  async function setStock(e: React.FormEvent) {
    e.preventDefault();
    if (!stockId || stockQty === "") return;
    await apiFetch(`/beneficios/estoque/${stockId}`, {
      method: "PATCH",
      body: JSON.stringify({ quantity: parseInt(stockQty, 10) }),
    });
    load();
  }

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-xl font-semibold text-slate-900">Benefícios eventuais</h1>
        <p className="text-sm text-slate-500">Tipos, estoque e concessões.</p>
      </div>
      {err && <p className="text-sm text-red-600">{err}</p>}
      {loading && <p className="text-slate-600">Carregando…</p>}

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-medium text-slate-900">Novo tipo de benefício</h2>
        <form onSubmit={createType} className="mt-4 grid max-w-xl gap-3 sm:grid-cols-2">
          <Field label="Nome *">
            <Input required value={newName} onChange={(e) => setNewName(e.target.value)} />
          </Field>
          <Field label="Unidade (ex. UN, KG)">
            <Input value={newUnit} onChange={(e) => setNewUnit(e.target.value)} />
          </Field>
          <Field label="Descrição" className="sm:col-span-2">
            <Input value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
          </Field>
          <button
            type="submit"
            className="rounded-lg bg-sky-900 px-4 py-2 text-sm text-white hover:bg-sky-800 sm:col-span-2"
          >
            Cadastrar tipo
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-medium text-slate-900">Tipos e estoque</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-2">Nome</th>
                <th className="px-3 py-2">Estoque</th>
              </tr>
            </thead>
            <tbody>
              {types.map((t) => (
                <tr key={t.id} className="border-b border-slate-100">
                  <td className="px-3 py-2 font-medium">{t.name}</td>
                  <td className="px-3 py-2">
                    {t.inventories?.[0]?.quantity ?? 0} {t.unit ?? ""}
                  </td>
                </tr>
              ))}
              {types.length === 0 && !loading && (
                <tr>
                  <td colSpan={2} className="px-3 py-4 text-slate-500">
                    Nenhum tipo cadastrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        <form onSubmit={setStock} className="mt-6 flex max-w-md flex-wrap items-end gap-3">
          <Field label="Tipo">
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={stockId}
              onChange={(e) => setStockId(e.target.value)}
            >
              {types.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Quantidade em estoque">
            <Input inputMode="numeric" value={stockQty} onChange={(e) => setStockQty(e.target.value)} />
          </Field>
          <button type="submit" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50">
            Atualizar estoque
          </button>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-medium text-slate-900">Conceder benefício</h2>
        <form onSubmit={grantBenefit} className="mt-4 grid max-w-2xl gap-3 sm:grid-cols-2">
          <Field label="Tipo">
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={grantTypeId}
              onChange={(e) => setGrantTypeId(e.target.value)}
            >
              {types.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Pessoa">
            <select
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              value={grantPersonId}
              onChange={(e) => setGrantPersonId(e.target.value)}
            >
              <option value="">Selecione</option>
              {persons.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.fullName}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Quantidade">
            <Input inputMode="numeric" value={grantQty} onChange={(e) => setGrantQty(e.target.value)} />
          </Field>
          <div className="flex items-end">
            <button type="submit" className="rounded-lg bg-sky-900 px-4 py-2 text-sm text-white hover:bg-sky-800">
              Conceder
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-medium text-slate-900">Últimas concessões</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="min-w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-2">Data</th>
                <th className="px-3 py-2">Benefício</th>
                <th className="px-3 py-2">Pessoa</th>
                <th className="px-3 py-2">Qtd</th>
              </tr>
            </thead>
            <tbody>
              {grants.map((g) => (
                <tr key={g.id} className="border-b border-slate-100">
                  <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                    {new Date(g.grantedAt).toLocaleString("pt-BR")}
                  </td>
                  <td className="px-3 py-2">{g.benefitType.name}</td>
                  <td className="px-3 py-2">{g.person.fullName}</td>
                  <td className="px-3 py-2">{g.quantity}</td>
                </tr>
              ))}
              {grants.length === 0 && !loading && (
                <tr>
                  <td colSpan={4} className="px-3 py-4 text-slate-500">
                    Nenhuma concessão.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
