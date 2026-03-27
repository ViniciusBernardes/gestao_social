import Link from "next/link";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 px-4">
      <div className="max-w-lg text-center">
        <p className="text-sm font-medium uppercase tracking-widest text-sky-800">SUAS · Assistência Social</p>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900 sm:text-4xl">
          Gestão municipal integrada
        </h1>
        <p className="mt-4 text-slate-600">
          CRAS, CREAS, cadastro familiar, atendimentos, benefícios eventuais e indicadores — arquitetura
          multi-tenant SaaS.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            href="/login"
            className="rounded-lg bg-sky-900 px-6 py-3 text-sm font-medium text-white shadow hover:bg-sky-800"
          >
            Entrar
          </Link>
          <Link
            href="/dashboard"
            className="rounded-lg border border-slate-300 bg-white px-6 py-3 text-sm font-medium text-slate-800 hover:bg-slate-50"
          >
            Painel
          </Link>
        </div>
      </div>
    </main>
  );
}
