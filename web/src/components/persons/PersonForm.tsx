"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Field, Input, Select, TextArea } from "@/components/ui/FormControls";
import { apiFetch } from "@/lib/api";
import type { IbgeCityRef, IbgeStateRef, Person } from "@/types/models";

function isoToDateInput(iso: string | null | undefined) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function maskCpf(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

function maskCep(v: string) {
  const d = v.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 5) return d;
  return `${d.slice(0, 5)}-${d.slice(5)}`;
}

type CepLookup = {
  cep: string;
  logradouro: string;
  bairro: string;
  localidade: string;
  cityId: string | null;
  stateId: string | null;
  uf: string;
};

type GeocodeResult = { latitude: number | null; longitude: number | null };

export function PersonForm({
  initial,
  onSubmit,
  submitLabel,
  isEdit = false,
}: {
  initial?: Person | null;
  onSubmit: (data: Record<string, unknown>) => Promise<void>;
  submitLabel: string;
  /** Se true, envia `cityId: null` ao limpar o município (PATCH). */
  isEdit?: boolean;
}) {
  const [fullName, setFullName] = useState(initial?.fullName ?? "");
  const [cpf, setCpf] = useState(maskCpf(initial?.cpf ?? ""));
  const [nis, setNis] = useState(initial?.nis ?? "");
  const [birthDate, setBirthDate] = useState(isoToDateInput(initial?.birthDate ?? null));
  const [phone, setPhone] = useState(initial?.phone ?? "");
  const [email, setEmail] = useState(initial?.email ?? "");
  const [gender, setGender] = useState(initial?.gender ?? "");

  const [cep, setCep] = useState(maskCep(initial?.cep ?? ""));
  const [neighborhood, setNeighborhood] = useState(initial?.neighborhood ?? "");
  const [streetName, setStreetName] = useState(
    initial?.streetName ?? initial?.street ?? "",
  );
  const [number, setNumber] = useState(initial?.number ?? "");
  const [numberComplement, setNumberComplement] = useState(initial?.numberComplement ?? "");
  const [complement, setComplement] = useState(initial?.complement ?? "");
  const [locationReference, setLocationReference] = useState(initial?.locationReference ?? "");

  const [states, setStates] = useState<IbgeStateRef[]>([]);
  const [cities, setCities] = useState<IbgeCityRef[]>([]);
  const [stateId, setStateId] = useState(initial?.ibgeCity?.state.id ?? "");
  const [cityId, setCityId] = useState(initial?.cityId ?? initial?.ibgeCity?.id ?? "");
  const [cityHint, setCityHint] = useState(initial?.city ?? "");
  const [stateUfHint, setStateUfHint] = useState(initial?.state ?? "");

  const [latitude, setLatitude] = useState(
    initial?.latitude != null ? String(initial.latitude) : "",
  );
  const [longitude, setLongitude] = useState(
    initial?.longitude != null ? String(initial.longitude) : "",
  );
  const [geoLocked, setGeoLocked] = useState(
    Boolean(initial?.latitude != null && initial?.longitude != null),
  );
  const [loading, setLoading] = useState(false);
  const [cepLoading, setCepLoading] = useState(false);
  const [geoLoading, setGeoLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const geoSkipDebounceUntil = useRef(0);
  /** Evita rodar geocode por debounce na primeira montagem quando há cadastro carregado. */
  const skipDebouncedGeoOnce = useRef(Boolean(initial));

  const cityName = useMemo(
    () => cities.find((c) => c.id === cityId)?.name ?? cityHint,
    [cities, cityId, cityHint],
  );
  const stateUf = useMemo(
    () => states.find((s) => s.id === stateId)?.uf ?? stateUfHint,
    [states, stateId, stateUfHint],
  );

  const runGeocode = useCallback(
    async (p: {
      street?: string;
      number?: string;
      neighborhood?: string;
      cityName?: string;
      stateUf?: string;
      cep?: string;
    }) => {
      if (!p.cityName?.trim() || !p.stateUf?.trim()) return;
      setGeoLoading(true);
      try {
        const r = await apiFetch<GeocodeResult>("/locations/geocode", {
          method: "POST",
          body: JSON.stringify({
            street: p.street?.trim() || undefined,
            number: p.number?.trim() || undefined,
            neighborhood: p.neighborhood?.trim() || undefined,
            cityName: p.cityName.trim(),
            stateUf: p.stateUf.trim(),
            cep: p.cep?.replace(/\D/g, "") || undefined,
          }),
        });
        if (r.latitude != null && r.longitude != null) {
          setLatitude(r.latitude.toFixed(6));
          setLongitude(r.longitude.toFixed(6));
          setGeoLocked(true);
          return;
        }
        throw new Error("fallback");
      } catch {
        // fallback cliente para reduzir falhas quando API externa oscila
        try {
          const q = [
            p.street?.trim(),
            p.number?.trim(),
            p.neighborhood?.trim(),
            p.cityName?.trim(),
            p.stateUf?.trim(),
            "Brasil",
          ]
            .filter(Boolean)
            .join(", ");
          const res = await fetch(
            `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=br`,
          );
          if (!res.ok) return;
          const data = (await res.json()) as { lat?: string; lon?: string }[];
          const first = data?.[0];
          if (!first?.lat || !first?.lon) return;
          setLatitude(Number(first.lat).toFixed(6));
          setLongitude(Number(first.lon).toFixed(6));
          setGeoLocked(true);
        } catch {
          // silencioso: geocode é assistivo, não bloqueia cadastro
        }
      } finally {
        setGeoLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    apiFetch<IbgeStateRef[]>("/locations/states")
      .then(setStates)
      .catch(() => setErr("Não foi possível carregar estados (IBGE). Rode o seed."));
  }, []);

  useEffect(() => {
    if (!stateId) {
      setCities([]);
      return;
    }
    apiFetch<IbgeCityRef[]>(`/locations/states/${stateId}/cities`)
      .then(setCities)
      .catch(() => setCities([]));
  }, [stateId]);

  useEffect(() => {
    if (skipDebouncedGeoOnce.current) {
      skipDebouncedGeoOnce.current = false;
      return;
    }
    if (!cityName || !stateUf) return;
    const hasAddress =
      streetName.trim().length > 0 ||
      neighborhood.trim().length > 0 ||
      cep.replace(/\D/g, "").length === 8;
    if (!hasAddress) return;
    const t = window.setTimeout(() => {
      if (Date.now() < geoSkipDebounceUntil.current) return;
      void runGeocode({
        street: streetName,
        number,
        neighborhood,
        cityName,
        stateUf,
        cep,
      });
    }, 900);
    return () => clearTimeout(t);
  }, [
    streetName,
    number,
    neighborhood,
    cityName,
    stateUf,
    cep,
    runGeocode,
  ]);

  useEffect(() => {
    if (!initial) return;
    setFullName(initial.fullName);
    setCpf(maskCpf(initial.cpf ?? ""));
    setNis(initial.nis ?? "");
    setBirthDate(isoToDateInput(initial.birthDate));
    setPhone(initial.phone ?? "");
    setEmail(initial.email ?? "");
    setGender(initial.gender ?? "");
    setCep(maskCep(initial.cep ?? ""));
    setNeighborhood(initial.neighborhood ?? "");
    setStreetName(initial.streetName ?? initial.street ?? "");
    setNumber(initial.number ?? "");
    setNumberComplement(initial.numberComplement ?? "");
    setComplement(initial.complement ?? "");
    setLocationReference(initial.locationReference ?? "");
    setStateId(initial.ibgeCity?.state.id ?? "");
    setCityId(initial.cityId ?? initial.ibgeCity?.id ?? "");
    setCityHint(initial.city ?? "");
    setStateUfHint(initial.state ?? "");
    setLatitude(initial.latitude != null ? String(initial.latitude) : "");
    setLongitude(initial.longitude != null ? String(initial.longitude) : "");
    setGeoLocked(Boolean(initial.latitude != null && initial.longitude != null));
  }, [initial]);

  async function buscarCep() {
    const digits = cep.replace(/\D/g, "");
    if (digits.length !== 8) {
      setErr("Informe um CEP com 8 dígitos.");
      return;
    }
    setCepLoading(true);
    setErr(null);
    try {
      const res = await apiFetch<CepLookup>(`/locations/cep/${digits}`);
      setCep(res.cep);
      setStreetName(res.logradouro);
      setNeighborhood(res.bairro);
      setCityHint(res.localidade ?? "");
      setStateUfHint(res.uf ?? "");
      if (res.stateId) setStateId(res.stateId);
      if (res.cityId) setCityId(res.cityId);
      geoSkipDebounceUntil.current = Date.now() + 2500;
      void runGeocode({
        street: res.logradouro,
        number: undefined,
        neighborhood: res.bairro,
        cityName: res.localidade,
        stateUf: res.uf,
        cep: res.cep,
      });
    } catch (e) {
      setErr(e instanceof Error ? e.message : "CEP não encontrado.");
    } finally {
      setCepLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    try {
      const body: Record<string, unknown> = {
        fullName,
        cpf: cpf.replace(/\D/g, "") || undefined,
        nis: nis || undefined,
        birthDate: birthDate || undefined,
        phone: phone || undefined,
        email: email || undefined,
        gender: gender || undefined,
        cep: cep.replace(/\D/g, "") || undefined,
        neighborhood: neighborhood || undefined,
        streetName: streetName || undefined,
        street: streetName || undefined,
        number: number || undefined,
        numberComplement: numberComplement || undefined,
        complement: complement || undefined,
        locationReference: locationReference || undefined,
        ...(isEdit ? { cityId: cityId || null } : cityId ? { cityId } : {}),
      };
      if (latitude) body.latitude = parseFloat(latitude);
      if (longitude) body.longitude = parseFloat(longitude);
      await onSubmit(body);
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Erro ao salvar");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
      {err && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{err}</p>}
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-medium text-slate-900">Identificação</h2>
        <p className="mt-1 text-xs text-slate-500">
          Campos alinhados ao cadastro familiar (nome, NIS, data de nascimento).
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Nome completo *">
            <Input required value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </Field>
          <Field label="NIS">
            <Input
              inputMode="numeric"
              maxLength={11}
              value={nis}
              onChange={(e) => setNis(e.target.value.replace(/\D/g, ""))}
            />
          </Field>
          <Field label="CPF">
            <Input
              inputMode="numeric"
              maxLength={14}
              placeholder="000.000.000-00"
              value={cpf}
              onChange={(e) => setCpf(maskCpf(e.target.value))}
            />
          </Field>
          <Field label="Data de nascimento">
            <Input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} />
          </Field>
          <Field label="Telefone">
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </Field>
          <Field label="E-mail">
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Sexo / identidade de gênero">
            <Select value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="">Selecione</option>
              <option value="FEMININO">Feminino</option>
              <option value="MASCULINO">Masculino</option>
              <option value="NAO_BINARIO">Não binário</option>
              <option value="OUTRO">Outro</option>
              <option value="PREFIRO_NAO_INFORMAR">Prefiro não informar</option>
            </Select>
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-medium text-slate-900">Endereço da família</h2>
        <p className="mt-1 text-xs text-slate-500">
          Informe o CEP e use Buscar para preencher logradouro e bairro; estado e município vêm da base IBGE
          (seed).
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="CEP">
            <div className="flex gap-2">
              <Input
                className="flex-1"
                placeholder="00000-000"
                value={cep}
                onChange={(e) => setCep(maskCep(e.target.value))}
                maxLength={9}
              />
              <button
                type="button"
                onClick={buscarCep}
                disabled={cepLoading}
                className="shrink-0 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm hover:bg-slate-50 disabled:opacity-60"
              >
                {cepLoading ? "…" : "Buscar"}
              </button>
            </div>
          </Field>
          <Field label="Estado (UF)">
            <Select
              value={stateId}
              onChange={(e) => {
                setStateId(e.target.value);
                setCityId("");
                setCityHint("");
                setStateUfHint("");
              }}
            >
              <option value="">Selecione</option>
              {states.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.uf} — {s.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Município" className="sm:col-span-2">
            <Select
              value={cityId}
              onChange={(e) => {
                setCityId(e.target.value);
                if (e.target.value) setCityHint("");
              }}
              disabled={!stateId}
            >
              <option value="">Selecione</option>
              {cities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
          </Field>
          <Field label="Localidade (bairro)" className="sm:col-span-2">
            <Input value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} />
          </Field>
          <Field label="Nome do logradouro" className="sm:col-span-2">
            <Input value={streetName} onChange={(e) => setStreetName(e.target.value)} />
          </Field>
          <Field label="Número">
            <Input value={number} onChange={(e) => setNumber(e.target.value)} />
          </Field>
          <Field label="Complemento do número">
            <Input value={numberComplement} onChange={(e) => setNumberComplement(e.target.value)} />
          </Field>
          <Field label="Complemento adicional" className="sm:col-span-2">
            <Input value={complement} onChange={(e) => setComplement(e.target.value)} />
          </Field>
          <Field label="Referência para localização" className="sm:col-span-2">
            <TextArea
              rows={2}
              value={locationReference}
              onChange={(e) => setLocationReference(e.target.value)}
            />
          </Field>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <h2 className="font-medium text-slate-900">Georreferenciamento</h2>
        <p className="mt-1 text-xs text-slate-500">
          Latitude e longitude são preenchidas automaticamente ao buscar o CEP ou ao informar endereço, cidade e
          UF (OpenStreetMap).
          {geoLoading ? " Localizando…" : ""}
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Latitude">
            <Input
              inputMode="decimal"
              placeholder="-23.55"
              value={latitude}
              readOnly={geoLocked}
              onChange={(e) => setLatitude(e.target.value)}
              className={geoLocked ? "bg-slate-100" : ""}
            />
          </Field>
          <Field label="Longitude">
            <Input
              inputMode="decimal"
              placeholder="-46.63"
              value={longitude}
              readOnly={geoLocked}
              onChange={(e) => setLongitude(e.target.value)}
              className={geoLocked ? "bg-slate-100" : ""}
            />
          </Field>
          {geoLocked && (
            <div className="sm:col-span-2">
              <button
                type="button"
                onClick={() => setGeoLocked(false)}
                className="rounded border border-slate-300 px-3 py-2 text-xs text-slate-700 hover:bg-slate-50"
              >
                Desbloquear latitude/longitude para edição manual
              </button>
            </div>
          )}
        </div>
      </section>
      <div className="flex flex-wrap gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-sky-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-800 disabled:opacity-60"
        >
          {loading ? "Salvando…" : submitLabel}
        </button>
      </div>
    </form>
  );
}
