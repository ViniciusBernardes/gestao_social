"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Field, Input, Select, TextArea } from "@/components/ui/FormControls";
import { apiFetch } from "@/lib/api";
import type { Family, OrganizationalUnit, Person } from "@/types/models";

export default function NovoAtendimentoPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [units, setUnits] = useState<OrganizationalUnit[]>([]);
  const [families, setFamilies] = useState<Family[]>([]);
  const [persons, setPersons] = useState<Person[]>([]);
  const [type, setType] = useState("ACOLHIMENTO");
  const [summary, setSummary] = useState("");
  const [detailedNotes, setDetailedNotes] = useState("");
  const [isConfidential, setIsConfidential] = useState(false);
  const [unitId, setUnitId] = useState("");
  const [familyId, setFamilyId] = useState("");
  const [beneficiaryId, setBeneficiaryId] = useState("");
  const [professionalId, setProfessionalId] = useState("");

  useEffect(() => {
    Promise.all([
      apiFetch<OrganizationalUnit[]>("/units"),
      apiFetch<Family[]>("/families"),
      apiFetch<Person[]>("/persons"),
    ]).then(([u, f, p]) => {
      setUnits(u);
      setFamilies(f);
      setPersons(p);
    });
  }, []);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const body: Record<string, unknown> = {
        type,
        summary: summary || undefined,
        detailedNotes: detailedNotes || undefined,
        isConfidential,
      };
      if (unitId) body.unitId = unitId;
      if (familyId) body.familyId = familyId;
      if (beneficiaryId) body.beneficiaryId = beneficiaryId;
      if (professionalId) body.professionalId = professionalId;
      await apiFetch("/atendimentos", { method: "POST", body: JSON.stringify(body) });
      router.push("/atendimentos");
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Erro ao salvar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <Link href="/atendimentos" className="text-sm text-sky-800 hover:underline">
        ← Voltar
      </Link>
      <h1 className="mt-4 text-xl font-semibold text-slate-900">Novo atendimento</h1>
      <form onSubmit={onSubmit} className="mt-6 max-w-2xl space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {err && <p className="text-sm text-red-600">{err}</p>}
        <Field label="Tipo *">
          <Input required value={type} onChange={(e) => setType(e.target.value)} />
        </Field>
        <Field label="Unidade">
          <Select value={unitId} onChange={(e) => setUnitId(e.target.value)}>
            <option value="">—</option>
            {units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.name} ({u.type})
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Família">
          <Select value={familyId} onChange={(e) => setFamilyId(e.target.value)}>
            <option value="">—</option>
            {families.map((f) => (
              <option key={f.id} value={f.id}>
                {f.familyCode ?? f.id.slice(0, 8)}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Beneficiário (pessoa)">
          <Select value={beneficiaryId} onChange={(e) => setBeneficiaryId(e.target.value)}>
            <option value="">—</option>
            {persons.map((p) => (
              <option key={p.id} value={p.id}>
                {p.fullName}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Profissional (pessoa)">
          <Select value={professionalId} onChange={(e) => setProfessionalId(e.target.value)}>
            <option value="">—</option>
            {persons.map((p) => (
              <option key={p.id} value={p.id}>
                {p.fullName}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Resumo">
          <Input value={summary} onChange={(e) => setSummary(e.target.value)} />
        </Field>
        <Field label="Detalhamento">
          <TextArea rows={4} value={detailedNotes} onChange={(e) => setDetailedNotes(e.target.value)} />
        </Field>
        <label className="flex items-center gap-2 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={isConfidential}
            onChange={(e) => setIsConfidential(e.target.checked)}
          />
          Registro sigiloso
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-sky-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-800 disabled:opacity-60"
        >
          {loading ? "Salvando…" : "Registrar"}
        </button>
      </form>
    </div>
  );
}
