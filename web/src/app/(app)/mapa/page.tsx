"use client";

import dynamic from "next/dynamic";

const FamiliesMap = dynamic(() => import("@/components/map/FamiliesMap"), {
  ssr: false,
  loading: () => <p className="text-slate-600">Carregando mapa…</p>,
});

export default function MapaPage() {
  return (
    <div>
      <h1 className="text-xl font-semibold text-slate-900">Mapa socioassistencial</h1>
      <p className="mt-1 text-sm text-slate-500">
        Famílias e unidades com latitude/longitude cadastradas.
      </p>
      <div className="mt-6">
        <FamiliesMap />
      </div>
    </div>
  );
}
