"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Field, Input } from "@/components/ui/FormControls";
import { apiFetch } from "@/lib/api";
import type { Family } from "@/types/models";

export default function EditarFamiliaPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [f, setF] = useState<Family | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const [familyCode, setFamilyCode] = useState("");
  const [monthlyIncome, setMonthlyIncome] = useState("");
  const [perCapitaIncome, setPerCapitaIncome] = useState("");
  const [vulnerabilityScore, setVulnerabilityScore] = useState("");
  const [vulnerabilityNotes, setVulnerabilityNotes] = useState("");
  const [addressLine, setAddressLine] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  useEffect(() => {
    apiFetch<Family>(`/families/${id}`).then((data) => {
      setF(data);
      setFamilyCode(data.familyCode ?? "");
      setMonthlyIncome(data.monthlyIncome != null ? String(data.monthlyIncome) : "");
      setPerCapitaIncome(data.perCapitaIncome != null ? String(data.perCapitaIncome) : "");
      setVulnerabilityScore(data.vulnerabilityScore != null ? String(data.vulnerabilityScore) : "");
      setVulnerabilityNotes(data.vulnerabilityNotes ?? "");
      setAddressLine(data.addressLine ?? "");
      setLatitude(data.latitude != null ? String(data.latitude) : "");
      setLongitude(data.longitude != null ? String(data.longitude) : "");
    });
  }, [id]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const body: Record<string, unknown> = {
        familyCode: familyCode || undefined,
        vulnerabilityNotes: vulnerabilityNotes || undefined,
        addressLine: addressLine || undefined,
      };
      if (monthlyIncome) body.monthlyIncome = parseFloat(monthlyIncome);
      if (perCapitaIncome) body.perCapitaIncome = parseFloat(perCapitaIncome);
      if (vulnerabilityScore) body.vulnerabilityScore = parseInt(vulnerabilityScore, 10);
      if (latitude) body.latitude = parseFloat(latitude);
      if (longitude) body.longitude = parseFloat(longitude);
      await apiFetch(`/families/${id}`, { method: "PATCH", body: JSON.stringify(body) });
      router.push("/familias");
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Erro ao salvar");
    } finally {
      setLoading(false);
    }
  }

  if (!f) return <p className="text-slate-600">Carregando…</p>;

  return (
    <div>
      <Link href="/familias" className="text-sm text-sky-800 hover:underline">
        ← Voltar
      </Link>
      <h1 className="mt-4 text-xl font-semibold text-slate-900">Editar família</h1>
      {f.members && f.members.length > 0 && (
        <p className="mt-2 text-sm text-slate-600">
          Membros: {f.members.map((m) => m.person.fullName).join(", ")}
        </p>
      )}
      <form onSubmit={onSubmit} className="mt-6 max-w-xl space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {err && <p className="text-sm text-red-600">{err}</p>}
        <Field label="Código familiar">
          <Input value={familyCode} onChange={(e) => setFamilyCode(e.target.value)} />
        </Field>
        <Field label="Renda mensal (R$)">
          <Input inputMode="decimal" value={monthlyIncome} onChange={(e) => setMonthlyIncome(e.target.value)} />
        </Field>
        <Field label="Renda per capita (R$)">
          <Input inputMode="decimal" value={perCapitaIncome} onChange={(e) => setPerCapitaIncome(e.target.value)} />
        </Field>
        <Field label="Score de vulnerabilidade">
          <Input inputMode="numeric" value={vulnerabilityScore} onChange={(e) => setVulnerabilityScore(e.target.value)} />
        </Field>
        <Field label="Observações">
          <Input value={vulnerabilityNotes} onChange={(e) => setVulnerabilityNotes(e.target.value)} />
        </Field>
        <Field label="Endereço">
          <Input value={addressLine} onChange={(e) => setAddressLine(e.target.value)} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Latitude">
            <Input value={latitude} onChange={(e) => setLatitude(e.target.value)} />
          </Field>
          <Field label="Longitude">
            <Input value={longitude} onChange={(e) => setLongitude(e.target.value)} />
          </Field>
        </div>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-sky-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-800 disabled:opacity-60"
        >
          {loading ? "Salvando…" : "Salvar"}
        </button>
      </form>
    </div>
  );
}
