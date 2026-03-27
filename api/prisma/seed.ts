import { PrismaClient, UnitType, SocialProgramType, IntegrationProvider } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const tenantSlug = process.env.DEFAULT_TENANT_SLUG || 'demo';
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@demo.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@123456';

  const tenant = await prisma.tenant.upsert({
    where: { slug: tenantSlug },
    update: {},
    create: {
      name: 'Prefeitura Demonstração',
      slug: tenantSlug,
    },
  });

  const permissions = [
    { code: 'users.read', description: 'Listar usuários' },
    { code: 'users.write', description: 'Gerenciar usuários' },
    { code: 'persons.read', description: 'Consultar pessoas' },
    { code: 'persons.write', description: 'Cadastrar/editar pessoas' },
    { code: 'families.read', description: 'Consultar famílias' },
    { code: 'families.write', description: 'Gerenciar famílias' },
    { code: 'units.read', description: 'Unidades CRAS/CREAS' },
    { code: 'units.write', description: 'Editar unidades' },
    { code: 'atendimentos.read', description: 'Ver atendimentos' },
    { code: 'atendimentos.write', description: 'Registrar atendimentos' },
    { code: 'beneficios.read', description: 'Benefícios' },
    { code: 'beneficios.write', description: 'Conceder benefícios' },
    { code: 'relatorios.read', description: 'Relatórios e exportações' },
    { code: 'dashboard.read', description: 'Indicadores RMA' },
    { code: 'integracoes.write', description: 'Configurar integrações' },
  ];

  for (const p of permissions) {
    await prisma.permission.upsert({
      where: { code: p.code },
      update: { description: p.description },
      create: p,
    });
  }

  const adminRole = await prisma.role.upsert({
    where: { id: '00000000-0000-4000-8000-000000000001' },
    update: { name: 'Administrador Municipal' },
    create: {
      id: '00000000-0000-4000-8000-000000000001',
      name: 'Administrador Municipal',
      description: 'Acesso total ao tenant',
      isSystem: true,
    },
  });

  const allPerms = await prisma.permission.findMany();
  for (const perm of allPerms) {
    await prisma.rolePermission.upsert({
      where: {
        roleId_permissionId: { roleId: adminRole.id, permissionId: perm.id },
      },
      update: {},
      create: { roleId: adminRole.id, permissionId: perm.id },
    });
  }

  const coordRole = await prisma.role.upsert({
    where: { id: '00000000-0000-4000-8000-000000000002' },
    update: {},
    create: {
      id: '00000000-0000-4000-8000-000000000002',
      name: 'Coordenação SUAS',
      description: 'Gestão operacional sem administração de usuários',
      isSystem: true,
    },
  });

  const coordCodes = [
    'persons.read',
    'persons.write',
    'families.read',
    'families.write',
    'units.read',
    'atendimentos.read',
    'atendimentos.write',
    'beneficios.read',
    'beneficios.write',
    'relatorios.read',
    'dashboard.read',
  ];
  for (const code of coordCodes) {
    const perm = await prisma.permission.findUnique({ where: { code } });
    if (perm) {
      await prisma.rolePermission.upsert({
        where: {
          roleId_permissionId: { roleId: coordRole.id, permissionId: perm.id },
        },
        update: {},
        create: { roleId: coordRole.id, permissionId: perm.id },
      });
    }
  }

  const hash = await bcrypt.hash(adminPassword, 12);
  const user = await prisma.user.upsert({
    where: {
      tenantId_email: { tenantId: tenant.id, email: adminEmail },
    },
    update: { passwordHash: hash },
    create: {
      tenantId: tenant.id,
      email: adminEmail,
      name: 'Administrador',
      passwordHash: hash,
    },
  });

  await prisma.userRole.upsert({
    where: {
      userId_roleId: { userId: user.id, roleId: adminRole.id },
    },
    update: {},
    create: { userId: user.id, roleId: adminRole.id },
  });

  const hasDemo = await prisma.organizationalUnit.count({ where: { tenantId: tenant.id } });
  if (hasDemo > 0) {
    console.log('Seed: dados de demonstração já existem para', tenant.slug);
    return;
  }

  const cras = await prisma.organizationalUnit.create({
    data: {
      tenantId: tenant.id,
      name: 'CRAS Centro',
      type: UnitType.CRAS,
      address: 'Rua Exemplo, 100 — Centro',
      latitude: -23.5505,
      longitude: -46.6333,
    },
  });

  await prisma.organizationalUnit.create({
    data: {
      tenantId: tenant.id,
      name: 'CREAS Regional',
      type: UnitType.CREAS,
      address: 'Av. Assistência, 200',
    },
  });

  const benefit = await prisma.benefitType.create({
    data: {
      tenantId: tenant.id,
      name: 'Cesta básica',
      unit: 'UN',
      description: 'Benefício eventual — estoque de demonstração',
    },
  });

  await prisma.benefitInventory.create({
    data: {
      tenantId: tenant.id,
      benefitTypeId: benefit.id,
      quantity: 120,
      batchNotes: 'Lote inicial seed',
    },
  });

  await prisma.socialProgram.createMany({
    data: [
      {
        tenantId: tenant.id,
        programType: SocialProgramType.BOLSA_FAMILIA,
        metadata: { observacao: 'Integração futura — CadÚnico' },
      },
      {
        tenantId: tenant.id,
        programType: SocialProgramType.BPC,
        metadata: { observacao: 'Integração futura — Dataprev' },
      },
    ],
  });

  for (const provider of [
    IntegrationProvider.CADUNICO,
    IntegrationProvider.SICON,
    IntegrationProvider.SIBEC,
  ]) {
    await prisma.integrationConfig.upsert({
      where: {
        tenantId_provider: { tenantId: tenant.id, provider },
      },
      update: {},
      create: {
        tenantId: tenant.id,
        provider,
        enabled: false,
        settingsJson: { modo: 'stub', documentacao: 'Configure credenciais oficiais quando disponível' },
      },
    });
  }

  const person = await prisma.person.create({
    data: {
      tenantId: tenant.id,
      fullName: 'Maria Demonstração',
      cpf: '00000000191',
      birthDate: new Date('1985-05-10'),
      phone: '(11) 99999-0000',
      city: 'Município Demo',
      state: 'SP',
    },
  });

  const family = await prisma.family.create({
    data: {
      tenantId: tenant.id,
      familyCode: 'FAM-DEMO-001',
      monthlyIncome: 1800,
      perCapitaIncome: 450,
      vulnerabilityScore: 3,
      latitude: -23.551,
      longitude: -46.634,
    },
  });

  await prisma.familyMember.create({
    data: {
      familyId: family.id,
      personId: person.id,
      kinship: 'Responsável',
      isResponsible: true,
    },
  });

  const profissional = await prisma.person.create({
    data: {
      tenantId: tenant.id,
      fullName: 'Técnica Assistência Social',
      cpf: '11144477735',
    },
  });

  await prisma.serviceRecord.create({
    data: {
      tenantId: tenant.id,
      unitId: cras.id,
      familyId: family.id,
      beneficiaryId: person.id,
      professionalId: profissional.id,
      type: 'ACOLHIMENTO',
      summary: 'Primeiro atendimento — cadastro familiar',
      isConfidential: false,
    },
  });

  await prisma.formTemplate.create({
    data: {
      tenantId: tenant.id,
      title: 'Ficha de visita domiciliar',
      schemaJson: {
        fields: [
          { id: 'situacao', label: 'Situação habitacional', type: 'select', options: ['Regular', 'Irregular'] },
          { id: 'observacoes', label: 'Observações', type: 'textarea' },
        ],
      },
    },
  });

  console.log('Seed OK — tenant:', tenant.slug, '| admin:', adminEmail, '| senha:', adminPassword);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
