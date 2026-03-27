"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Field, Input, Select } from "@/components/ui/FormControls";
import { apiFetch } from "@/lib/api";
import type { OrganizationalUnit } from "@/types/models";

export default function EditarUnidadePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [u, setU] = useState<OrganizationalUnit | null>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [type, setType] = useState("CRAS");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");

  useEffect(() => {
    apiFetch<OrganizationalUnit>(`/units/${id}`).then((data) => {
      setU(data);
      setName(data.name);
      setType(data.type);
      setAddress(data.address ?? "");
      setPhone(data.phone ?? "");
      setLatitude(data.latitude != null ? String(data.latitude) : "");
      setLongitude(data.longitude != null ? String(data.longitude) : "");
    });
  }, [id]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const body: Record<string, unknown> = { name, type, address, phone };
      body.latitude = latitude ? parseFloat(latitude) : null;
      body.longitude = longitude ? parseFloat(longitude) : null;
      await apiFetch(`/units/${id}`, { method: "PATCH", body: JSON.stringify(body) });
      router.push("/unidades");
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Erro ao salvar");
    } finally {
      setLoading(false);
    }
  }

  if (!u) return <p className="text-slate-600">Carregando…</p>;

  return (
    <div>
      <Link href="/unidades" className="text-sm text-sky-800 hover:underline">
        ← Voltar
      </Link>
      <h1 className="mt-4 text-xl font-semibold text-slate-900">Editar unidade</h1>
      <form onSubmit={onSubmit} className="mt-6 max-w-xl space-y-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        {err && <p className="text-sm text-red-600">{err}</p>}
        <Field label="Nome *">
          <Input required value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Tipo *">
          <Select value={type} onChange={(e) => setType(e.target.value)}>
            <option value="CRAS">CRAS</option>
            <option value="CREAS">CREAS</option>
            <option value="OUTRO">Outro</option>
          </Select>
        </Field>
        <Field label="Endereço">
          <Input value={address} onChange={(e) => setAddress(e.target.value)} />
        </Field>
        <Field label="Telefone">
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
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
