"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { PersonForm } from "@/components/persons/PersonForm";
import { apiFetch } from "@/lib/api";
import type { Person } from "@/types/models";

export default function EditarPessoaPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [person, setPerson] = useState<Person | null>(null);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    apiFetch<Person>(`/persons/${id}`)
      .then(setPerson)
      .catch(() => setErr("Não foi possível carregar o cadastro."));
  }, [id]);

  if (err) {
    return <p className="text-red-600">{err}</p>;
  }
  if (!person) {
    return <p className="text-slate-600">Carregando…</p>;
  }

  return (
    <div>
      <Link href="/pessoas" className="text-sm text-sky-800 hover:underline">
        ← Voltar à lista
      </Link>
      <h1 className="mt-4 text-xl font-semibold text-slate-900">Editar pessoa</h1>
      <div className="mt-6">
        <PersonForm
          initial={person}
          isEdit
          submitLabel="Salvar alterações"
          onSubmit={async (body) => {
            await apiFetch(`/persons/${id}`, {
              method: "PATCH",
              body: JSON.stringify(body),
            });
            router.push("/pessoas");
          }}
        />
      </div>
    </div>
  );
}
