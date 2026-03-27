import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { UpdatePersonDto } from './dto/update-person.dto';

export type PersonCreateFields = {
  fullName: string;
  cpf?: string;
  nis?: string;
  birthDate?: Date;
  phone?: string;
  latitude?: number;
  longitude?: number;
  email?: string;
  gender?: string;
  street?: string;
  streetType?: string;
  streetTitle?: string;
  streetName?: string;
  number?: string;
  numberComplement?: string;
  complement?: string;
  neighborhood?: string;
  locationReference?: string;
  city?: string;
  state?: string;
  cityId?: string;
  cep?: string;
};

@Injectable()
export class PersonsService {
  constructor(private readonly prisma: PrismaService) {}

  list(tenantId: string, q?: string) {
    return this.prisma.person.findMany({
      where: {
        tenantId,
        isActive: true,
        mergedIntoId: null,
        ...(q
          ? {
              OR: [
                { fullName: { contains: q, mode: 'insensitive' } },
                { cpf: { contains: q } },
                { nis: { contains: q } },
              ],
            }
          : {}),
      },
      orderBy: { fullName: 'asc' },
      take: 200,
      include: {
        ibgeCity: { include: { state: true } },
      },
    });
  }

  get(tenantId: string, id: string) {
    return this.prisma.person.findFirst({
      where: { id, tenantId },
      include: {
        ibgeCity: { include: { state: true } },
        familyMembers: { include: { family: true } },
      },
    });
  }

  private async resolveCityStateFromCityId(cityId: string) {
    const row = await this.prisma.ibgeCity.findUnique({
      where: { id: cityId },
      include: { state: true },
    });
    if (!row) throw new BadRequestException('Município inválido');
    return { city: row.name, state: row.state.uf };
  }

  async create(tenantId: string, data: PersonCreateFields) {
    let city = data.city ?? null;
    let state = data.state ?? null;
    if (data.cityId) {
      const r = await this.resolveCityStateFromCityId(data.cityId);
      city = r.city;
      state = r.state;
    }

    return this.prisma.person.create({
      data: {
        tenant: { connect: { id: tenantId } },
        fullName: data.fullName,
        cpf: data.cpf,
        nis: data.nis,
        birthDate: data.birthDate,
        phone: data.phone,
        latitude: data.latitude,
        longitude: data.longitude,
        email: data.email,
        gender: data.gender,
        street: data.street,
        streetType: data.streetType,
        streetTitle: data.streetTitle,
        streetName: data.streetName,
        number: data.number,
        numberComplement: data.numberComplement,
        complement: data.complement,
        neighborhood: data.neighborhood,
        locationReference: data.locationReference,
        city,
        state,
        cep: data.cep,
        ...(data.cityId
          ? { ibgeCity: { connect: { id: data.cityId } } }
          : {}),
      },
      include: { ibgeCity: { include: { state: true } } },
    });
  }

  async remove(tenantId: string, id: string) {
    await this.ensure(tenantId, id);
    return this.prisma.person.update({
      where: { id },
      data: { isActive: false },
    });
  }

  async update(tenantId: string, id: string, dto: UpdatePersonDto) {
    await this.ensure(tenantId, id);
    const data: Prisma.PersonUpdateInput = {};
    const assign = <K extends keyof UpdatePersonDto>(key: K, val: UpdatePersonDto[K]) => {
      if (val !== undefined) (data as Record<string, unknown>)[key as string] = val;
    };
    assign('fullName', dto.fullName);
    assign('cpf', dto.cpf);
    assign('nis', dto.nis);
    assign('phone', dto.phone);
    assign('email', dto.email);
    assign('gender', dto.gender);
    assign('street', dto.street);
    assign('streetType', dto.streetType);
    assign('streetTitle', dto.streetTitle);
    assign('streetName', dto.streetName);
    assign('number', dto.number);
    assign('numberComplement', dto.numberComplement);
    assign('complement', dto.complement);
    assign('neighborhood', dto.neighborhood);
    assign('locationReference', dto.locationReference);
    assign('cep', dto.cep);
    assign('latitude', dto.latitude);
    assign('longitude', dto.longitude);

    if (dto.cityId !== undefined) {
      if (dto.cityId) {
        const r = await this.resolveCityStateFromCityId(dto.cityId);
        data.city = r.city;
        data.state = r.state;
        data.ibgeCity = { connect: { id: dto.cityId } };
      } else {
        data.city = null;
        data.state = null;
        data.ibgeCity = { disconnect: true };
      }
    } else {
      assign('city', dto.city);
      assign('state', dto.state);
    }

    if (dto.birthDate !== undefined) {
      data.birthDate = dto.birthDate ? new Date(dto.birthDate) : null;
    }
    return this.prisma.person.update({
      where: { id },
      data,
      include: { ibgeCity: { include: { state: true } } },
    });
  }

  async merge(
    tenantId: string,
    sourceId: string,
    targetId: string,
    reason?: string,
  ) {
    if (sourceId === targetId) {
      throw new BadRequestException('Origem e destino não podem ser iguais');
    }
    const [src, tgt] = await Promise.all([
      this.prisma.person.findFirst({ where: { id: sourceId, tenantId } }),
      this.prisma.person.findFirst({ where: { id: targetId, tenantId } }),
    ]);
    if (!src || !tgt) throw new NotFoundException('Pessoa não encontrada');
    return this.prisma.$transaction(async (tx) => {
      await tx.personMerge.create({
        data: { tenantId, sourceId, targetId, reason },
      });
      await tx.person.update({
        where: { id: sourceId },
        data: { mergedIntoId: targetId },
      });
      return { ok: true, merged: sourceId, into: targetId };
    });
  }

  private async ensure(tenantId: string, id: string) {
    const row = await this.prisma.person.findFirst({ where: { id, tenantId } });
    if (!row) throw new NotFoundException('Pessoa não encontrada');
  }
}
