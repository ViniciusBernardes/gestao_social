"use client";

import { useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer, CircleMarker } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { apiFetch } from "@/lib/api";

type Fam = { id: string; codigo: string | null; lat: number | null; lng: number | null; vulnerabilidade: number | null };
type Unit = { id: string; nome: string; tipo: string; lat: number | null; lng: number | null };

export default function FamiliesMap() {
  const [familias, setFamilias] = useState<Fam[]>([]);
  const [unidades, setUnidades] = useState<Unit[]>([]);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    const fixIcons = () => {
      delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: string })._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl:
          "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png",
        iconUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png",
        shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png",
      });
    };
    fixIcons();
  }, []);

  useEffect(() => {
    Promise.all([apiFetch<Fam[]>("/geo/familias"), apiFetch<Unit[]>("/geo/unidades")])
      .then(([f, u]) => {
        setFamilias(f.filter((x) => x.lat != null && x.lng != null));
        setUnidades(u.filter((x) => x.lat != null && x.lng != null));
      })
      .catch(() => setErr("Não foi possível carregar dados geográficos."));
  }, []);

  const center = useMemo(() => {
    const all = [...familias, ...unidades];
    if (!all.length) return [-14.235, -51.9253] as [number, number];
    const f = familias[0];
    if (f?.lat != null && f?.lng != null) return [f.lat, f.lng] as [number, number];
    const u = unidades[0];
    return [u.lat!, u.lng!] as [number, number];
  }, [familias, unidades]);

  return (
    <div className="space-y-4">
      {err && <p className="text-sm text-red-600">{err}</p>}
      <div className="h-[min(70vh,560px)] w-full overflow-hidden rounded-xl border border-slate-200 shadow-inner">
        <MapContainer
          key={`${center[0]}-${center[1]}-${familias.length}-${unidades.length}`}
          center={center}
          zoom={13}
          className="h-full w-full"
          scrollWheelZoom
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {familias.map((f) => (
            <CircleMarker
              key={f.id}
              center={[f.lat!, f.lng!]}
              radius={8}
              pathOptions={{
                color: "#0ea5e9",
                fillColor: "#38bdf8",
                fillOpacity: 0.7,
              }}
            >
              <Popup>
                <strong>Família</strong>
                <br />
                {f.codigo || f.id.slice(0, 8)}
                <br />
                Vulnerabilidade: {f.vulnerabilidade ?? "—"}
              </Popup>
            </CircleMarker>
          ))}
          {unidades.map((u) => (
            <Marker key={u.id} position={[u.lat!, u.lng!]}>
              <Popup>
                <strong>{u.nome}</strong>
                <br />
                {u.tipo}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
      <p className="text-xs text-slate-500">
        Círculos: famílias com coordenadas. Marcadores padrão: unidades (CRAS/CREAS) georreferenciadas.
      </p>
    </div>
  );
}
