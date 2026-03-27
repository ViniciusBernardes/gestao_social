import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { CreatePersonDto } from './dto/create-person.dto';
import { UpdatePersonDto } from './dto/update-person.dto';
import { PersonsService } from './persons.service';

@ApiTags('persons')
@ApiBearerAuth()
@Controller('persons')
export class PersonsController {
  constructor(private readonly persons: PersonsService) {}

  @Get()
  @RequirePermissions('persons.read')
  list(@CurrentUser() user: JwtUser, @Query('q') q?: string) {
    return this.persons.list(user.tenantId, q);
  }

  @Get(':id')
  @RequirePermissions('persons.read')
  get(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.persons.get(user.tenantId, id);
  }

  @Post()
  @RequirePermissions('persons.write')
  create(@CurrentUser() user: JwtUser, @Body() dto: CreatePersonDto) {
    return this.persons.create(user.tenantId, {
      fullName: dto.fullName,
      cpf: dto.cpf,
      nis: dto.nis,
      birthDate: dto.birthDate ? new Date(dto.birthDate) : undefined,
      phone: dto.phone,
      latitude: dto.latitude,
      longitude: dto.longitude,
      email: dto.email,
      gender: dto.gender,
      street: dto.street,
      streetType: dto.streetType,
      streetTitle: dto.streetTitle,
      streetName: dto.streetName,
      number: dto.number,
      numberComplement: dto.numberComplement,
      complement: dto.complement,
      neighborhood: dto.neighborhood,
      locationReference: dto.locationReference,
      city: dto.city,
      state: dto.state,
      cityId: dto.cityId,
      cep: dto.cep,
    });
  }

  @Patch(':id')
  @RequirePermissions('persons.write')
  update(
    @CurrentUser() user: JwtUser,
    @Param('id') id: string,
    @Body() dto: UpdatePersonDto,
  ) {
    return this.persons.update(user.tenantId, id, dto);
  }

  @Delete(':id')
  @RequirePermissions('persons.write')
  remove(@CurrentUser() user: JwtUser, @Param('id') id: string) {
    return this.persons.remove(user.tenantId, id);
  }

  @Post(':id/unificar')
  @RequirePermissions('persons.write')
  merge(
    @CurrentUser() user: JwtUser,
    @Param('id') sourceId: string,
    @Body() body: { targetId: string; reason?: string },
  ) {
    return this.persons.merge(
      user.tenantId,
      sourceId,
      body.targetId,
      body.reason,
    );
  }
}
