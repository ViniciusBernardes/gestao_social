export type IbgeStateRef = {
  id: string;
  ibgeCode: number;
  uf: string;
  name: string;
};

export type IbgeCityRef = {
  id: string;
  ibgeCode: number;
  name: string;
  stateId: string;
};

export type Person = {
  id: string;
  fullName: string;
  cpf: string | null;
  nis: string | null;
  birthDate: string | null;
  phone: string | null;
  email: string | null;
  gender: string | null;
  street: string | null;
  streetType: string | null;
  streetTitle: string | null;
  streetName: string | null;
  number: string | null;
  numberComplement: string | null;
  complement: string | null;
  neighborhood: string | null;
  locationReference: string | null;
  city: string | null;
  state: string | null;
  cityId: string | null;
  cep: string | null;
  latitude: string | number | null;
  longitude: string | number | null;
  isActive: boolean;
  ibgeCity?: {
    id: string;
    name: string;
    ibgeCode: number;
    state: { id: string; uf: string; name: string };
  } | null;
};

export type Family = {
  id: string;
  familyCode: string | null;
  monthlyIncome: string | number | null;
  perCapitaIncome: string | number | null;
  vulnerabilityScore: number | null;
  vulnerabilityNotes: string | null;
  addressLine: string | null;
  latitude: string | number | null;
  longitude: string | number | null;
  members?: { person: Person; kinship: string }[];
};

export type OrganizationalUnit = {
  id: string;
  name: string;
  type: string;
  address: string | null;
  phone: string | null;
  latitude: string | number | null;
  longitude: string | number | null;
  isActive: boolean;
};

export type ServiceRecord = {
  id: string;
  type: string;
  summary: string | null;
  detailedNotes?: string | null;
  occurredAt: string;
  isConfidential: boolean;
  beneficiary?: Person | null;
  professional?: Person | null;
  family?: Family | null;
  unit?: OrganizationalUnit | null;
};

export type BenefitType = {
  id: string;
  name: string;
  description: string | null;
  unit: string | null;
  inventories?: { quantity: number }[];
};

export type Role = {
  id: string;
  name: string;
  description: string | null;
  isSystem?: boolean;
  permissions?: { permission: Permission }[];
};

export type Permission = {
  id: string;
  code: string;
  description: string | null;
};

export type User = {
  id: string;
  email: string;
  name: string;
  isActive: boolean;
  mustResetPassword?: boolean;
  accessExpiresAt: string | null;
  createdAt: string;
  roles: { role: Role }[];
};
