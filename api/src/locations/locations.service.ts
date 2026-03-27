import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { GeocodeDto } from './dto/geocode.dto';

const NOMINATIM_UA = 'MassarandubaSUAS/1.0 (assistencia-social; +https://github.com)';

@Injectable()
export class LocationsService {
  constructor(private readonly prisma: PrismaService) {}

  listStates() {
    return this.prisma.ibgeState.findMany({
      orderBy: { name: 'asc' },
      select: { id: true, ibgeCode: true, uf: true, name: true },
    });
  }

  listCitiesByState(stateId: string) {
    return this.prisma.ibgeCity.findMany({
      where: { stateId },
      orderBy: { name: 'asc' },
      select: { id: true, ibgeCode: true, name: true, stateId: true },
    });
  }

  async lookupCep(raw: string) {
    const digits = raw.replace(/\D/g, '');
    if (digits.length !== 8) {
      throw new BadRequestException('CEP deve ter 8 dígitos');
    }
    const res = await fetch(`https://viacep.com.br/ws/${digits}/json/`);
    if (!res.ok) throw new NotFoundException('Falha ao consultar CEP');
    const data = (await res.json()) as {
      erro?: boolean;
      cep?: string;
      logradouro?: string;
      complemento?: string;
      bairro?: string;
      localidade?: string;
      uf?: string;
      ibge?: string;
    };
    if (data.erro) {
      throw new NotFoundException('CEP não encontrado');
    }
    const ibge = data.ibge ? parseInt(data.ibge, 10) : NaN;
    const cityRow =
      Number.isFinite(ibge) && ibge > 0
        ? await this.prisma.ibgeCity.findUnique({
            where: { ibgeCode: ibge },
            include: { state: true },
          })
        : null;

    const stateByUf =
      !cityRow && data.uf
        ? await this.prisma.ibgeState.findUnique({
            where: { uf: data.uf },
          })
        : null;

    return {
      cep: data.cep ?? `${digits.slice(0, 5)}-${digits.slice(5)}`,
      logradouro: data.logradouro ?? '',
      complementoViaCep: data.complemento ?? '',
      bairro: data.bairro ?? '',
      localidade: data.localidade ?? '',
      uf: data.uf ?? '',
      ibgeMunicipio: Number.isFinite(ibge) ? ibge : null,
      cityId: cityRow?.id ?? null,
      stateId: cityRow?.stateId ?? stateByUf?.id ?? null,
      city: cityRow
        ? { id: cityRow.id, name: cityRow.name, ibgeCode: cityRow.ibgeCode }
        : data.localidade
          ? { id: null, name: data.localidade, ibgeCode: ibge }
          : null,
      state: cityRow
        ? {
            id: cityRow.state.id,
            uf: cityRow.state.uf,
            name: cityRow.state.name,
          }
        : stateByUf
          ? { id: stateByUf.id, uf: stateByUf.uf, name: stateByUf.name }
          : data.uf
            ? { id: null, uf: data.uf, name: data.uf }
            : null,
    };
  }

  /**
   * Geocodificação via Nominatim (OpenStreetMap). Uso moderado (política: ~1 req/s).
   */
  async geocode(dto: GeocodeDto) {
    const cityName = dto.cityName?.trim();
    const stateUf = dto.stateUf?.trim();
    if (!cityName || !stateUf) {
      throw new BadRequestException('Informe município e UF para localizar no mapa.');
    }

    const cepDigits = dto.cep?.replace(/\D/g, '') ?? '';
    const parts: string[] = [];
    const street = dto.street?.trim();
    const number = dto.number?.trim();
    const neighborhood = dto.neighborhood?.trim();
    if (street) parts.push(street);
    if (number) parts.push(number);
    if (neighborhood) parts.push(neighborhood);
    parts.push(cityName);
    parts.push(stateUf);
    if (cepDigits.length === 8) parts.push(`CEP ${cepDigits}`);
    let q = `${parts.join(', ')}, Brasil`;

    let row = await this.nominatimSearch(q);
    if (!row && street && number) {
      q = `${street} ${number}, ${cityName}, ${stateUf}, Brasil`;
      row = await this.nominatimSearch(q);
    }
    if (!row && cepDigits.length === 8) {
      q = `CEP ${cepDigits}, ${cityName}, ${stateUf}, Brasil`;
      row = await this.nominatimSearch(q);
    }
    if (!row) {
      return { latitude: null as number | null, longitude: null as number | null };
    }
    return {
      latitude: parseFloat(row.lat),
      longitude: parseFloat(row.lon),
    };
  }

  private async nominatimSearch(q: string): Promise<{ lat: string; lon: string } | null> {
    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=1&countrycodes=br`;
    const res = await fetch(url, {
      headers: {
        'User-Agent': NOMINATIM_UA,
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { lat?: string; lon?: string }[];
    const first = data?.[0];
    if (!first?.lat || !first?.lon) return null;
    return { lat: first.lat, lon: first.lon };
  }
}
