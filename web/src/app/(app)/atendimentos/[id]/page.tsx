"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Field, Input, Select, TextArea } from "@/components/ui/FormControls";
import { apiFetch } from "@/lib/api";
import type { Family, OrganizationalUnit, Person, ServiceRecord } from "@/types/models";

type RecordDetail = ServiceRecord & {
  detailedNotes: string | null;
  referrals?: { id: string; destination: string; reason: string | null; status: string }[];
};

export default function AtendimentoDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [r, setR] = useState<RecordDetail | null>(null);
  const [units, setUnits] = useState<OrganizationalUnit[]>([]);
  const [families, setFamilies] = useState<Family[]>([]);
  const [persons, setPersons] = useState<Person[]>([]);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [edit, setEdit] = useState({
    type: "",
    summary: "",
    detailedNotes: "",
    isConfidential: false,
    unitId: "",
    familyId: "",
    beneficiaryId: "",
    professionalId: "",
  });
  const [refDest, setRefDest] = useState("");
  const [refReason, setRefReason] = useState("");

  function reload() {
    apiFetch<RecordDetail>(`/atendimentos/${id}`).then((data) => {
      setR(data);
      setEdit({
        type: data.type,
        summary: data.summary ?? "",
        detailedNotes: data.detailedNotes ?? "",
        isConfidential: data.isConfidential,
        unitId: data.unit?.id ?? "",
        familyId: data.family?.id ?? "",
        beneficiaryId: data.beneficiary?.id ?? "",
        professionalId: data.professional?.id ?? "",
      });
    });
  }

  useEffect(() => {
    reload();
    Promise.all([
      apiFetch<OrganizationalUnit[]>("/units"),
      apiFetch<Family[]>("/families"),
      apiFetch<Person[]>("/persons"),
    ]).then(([u, f, p]) => {
      setUnits(u);
      setFamilies(f);
      setPersons(p);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload ao mudar id
  }, [id]);

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const body: Record<string, unknown> = {
        type: edit.type,
        summary: edit.summary || null,
        detailedNotes: edit.detailedNotes || null,
        isConfidential: edit.isConfidential,
        unitId: edit.unitId || null,
        familyId: edit.familyId || null,
        beneficiaryId: edit.beneficiaryId || null,
        professionalId: edit.professionalId || null,
      };
      await apiFetch(`/atendimentos/${id}`, { method: "PATCH", body: JSON.stringify(body) });
      reload();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Erro ao salvar");
    } finally {
      setLoading(false);
    }
  }

  async function addReferral(e: React.FormEvent) {
    e.preventDefault();
    if (!refDest.trim()) return;
    setLoading(true);
    try {
      await apiFetch(`/atendimentos/${id}/encaminhamentos`, {
        method: "POST",
        body: JSON.stringify({ destination: refDest, reason: refReason || undefined }),
      });
      setRefDest("");
      setRefReason("");
      reload();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Erro");
    } finally {
      setLoading(false);
    }
  }

  async function remove() {
    if (!confirm("Excluir este atendimento?")) return;
    await apiFetch(`/atendimentos/${id}`, { method: "DELETE" });
    router.push("/atendimentos");
  }

  if (!r) return <p className="text-slate-600">Carregando…</p>;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Link href="/atendimentos" className="text-sm text-sky-800 hover:underline">
            ← Lista
          </Link>
          <h1 className="mt-2 text-xl font-semibold text-slate-900">Atendimento</h1>
          <p className="text-sm text-slate-500">
            {new Date(r.occurredAt).toLocaleString("pt-BR")}
          </p>
        </div>
        <button
          type="button"
          onClick={remove}
          className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800 hover:bg-red-100"
        >
          Excluir registro
        </button>
      </div>

      {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}

      <form onSubmit={saveEdit} className="max-w-2xl space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-medium text-slate-900">Editar</h2>
        <Field label="Tipo *">
          <Input required value={edit.type} onChange={(e) => setEdit({ ...edit, type: e.target.value })} />
        </Field>
        <Field label="Unidade">
          <Select value={edit.unitId} onChange={(e) => setEdit({ ...edit, unitId: e.target.value })}>
            <option value="">—</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Família">
          <Select value={edit.familyId} onChange={(e) => setEdit({ ...edit, familyId: e.target.value })}>
            <option value="">—</option>
            {families.map((f) => (
              <option key={f.id} value={f.id}>
                {f.familyCode ?? f.id.slice(0, 8)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Beneficiário">
          <Select
            value={edit.beneficiaryId}
            onChange={(e) => setEdit({ ...edit, beneficiaryId: e.target.value })}
          >
            <option value="">—</option>
            {persons.map((p) => (
              <option key={p.id} value={p.id}>
                {p.fullName}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Profissional">
          <Select
            value={edit.professionalId}
            onChange={(e) => setEdit({ ...edit, professionalId: e.target.value })}
          >
            <option value="">—</option>
            {persons.map((p) => (
              <option key={p.id} value={p.id}>
                {p.fullName}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Resumo">
          <Input value={edit.summary} onChange={(e) => setEdit({ ...edit, summary: e.target.value })} />
        </Field>
        <Field label="Detalhamento">
          <TextArea
            rows={4}
            value={edit.detailedNotes}
            onChange={(e) => setEdit({ ...edit, detailedNotes: e.target.value })}
          />
        </Field>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={edit.isConfidential}
            onChange={(e) => setEdit({ ...edit, isConfidential: e.target.checked })}
          />
          Sigiloso
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-sky-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-800 disabled:opacity-60"
        >
          {loading ? "Salvando…" : "Salvar alterações"}
        </button>
      </form>

      <section className="max-w-2xl rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-medium text-slate-900">Encaminhamentos</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {(r.referrals ?? []).map((ref) => (
            <li key={ref.id} className="rounded-lg bg-slate-50 px-3 py-2">
              <strong>{ref.destination}</strong> — {ref.status}
              {ref.reason && <span className="block text-slate-600">{ref.reason}</span>}
            </li>
          ))}
          {(r.referrals ?? []).length === 0 && (
            <li className="text-slate-500">Nenhum encaminhamento.</li>
          )}
        </ul>
        <form onSubmit={addReferral} className="mt-4 space-y-2 border-t border-slate-100 pt-4">
          <Field label="Destino">
            <Input value={refDest} onChange={(e) => setRefDest(e.target.value)} placeholder="Órgão ou serviço" />
          </Field>
          <Field label="Motivo">
            <Input value={refReason} onChange={(e) => setRefReason(e.target.value)} />
          </Field>
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm hover:bg-slate-50"
          >
            Adicionar encaminhamento
          </button>
        </form>
      </section>
    </div>
  );
}
