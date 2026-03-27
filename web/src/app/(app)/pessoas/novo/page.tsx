"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { PersonForm } from "@/components/persons/PersonForm";
import { apiFetch } from "@/lib/api";

export default function NovaPessoaPage() {
  const router = useRouter();

  return (
    <div>
      <Link href="/pessoas" className="text-sm text-sky-800 hover:underline">
        ← Voltar à lista
      </Link>
      <h1 className="mt-4 text-xl font-semibold text-slate-900">Nova pessoa</h1>
      <div className="mt-6">
        <PersonForm
          submitLabel="Cadastrar"
          onSubmit={async (body) => {
            await apiFetch("/persons", { method: "POST", body: JSON.stringify(body) });
            router.push("/pessoas");
          }}
        />
      </div>
    </div>
  );
}
