/**
 * Popula IbgeState e IbgeCity a partir da API de localidades do IBGE.
 * Execute: npm run prisma:seed-ibge (na pasta api)
 */
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

type IbgeEstado = { id: number; sigla: string; nome: string };
type IbgeMunicipio = { id: number; nome: string };

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
  return res.json() as Promise<T>;
}

async function main() {
  const states = await fetchJson<IbgeEstado[]>(
    'https://servicodados.ibge.gov.br/api/v1/localidades/estados?orderBy=nome',
  );

  let cityCount = 0;
  for (const s of states) {
    const state = await prisma.ibgeState.upsert({
      where: { ibgeCode: s.id },
      create: {
        ibgeCode: s.id,
        uf: s.sigla,
        name: s.nome,
      },
      update: { name: s.nome, uf: s.sigla },
    });

    const municipios = await fetchJson<IbgeMunicipio[]>(
      `https://servicodados.ibge.gov.br/api/v1/localidades/estados/${s.id}/municipios`,
    );

    for (const m of municipios) {
      await prisma.ibgeCity.upsert({
        where: { ibgeCode: m.id },
        create: {
          ibgeCode: m.id,
          name: m.nome,
          stateId: state.id,
        },
        update: { name: m.nome, stateId: state.id },
      });
      cityCount += 1;
    }
    console.log(`UF ${s.sigla}: ${municipios.length} municípios`);
  }

  console.log(`Concluído: ${states.length} UFs, ${cityCount} municípios.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
