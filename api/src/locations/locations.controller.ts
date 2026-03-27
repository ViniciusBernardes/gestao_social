import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { RequirePermissions } from '../common/decorators/permissions.decorator';
import type { JwtUser } from '../auth/types/jwt-user.type';
import { GeocodeDto } from './dto/geocode.dto';
import { LocationsService } from './locations.service';

@ApiTags('locations')
@ApiBearerAuth()
@Controller('locations')
export class LocationsController {
  constructor(private readonly locations: LocationsService) {}

  @Get('states')
  @RequirePermissions('persons.read')
  states(@CurrentUser() _user: JwtUser) {
    return this.locations.listStates();
  }

  @Get('states/:stateId/cities')
  @RequirePermissions('persons.read')
  cities(
    @CurrentUser() _user: JwtUser,
    @Param('stateId') stateId: string,
  ) {
    return this.locations.listCitiesByState(stateId);
  }

  @Get('cep/:cep')
  @RequirePermissions('persons.read')
  cep(@CurrentUser() _user: JwtUser, @Param('cep') cep: string) {
    return this.locations.lookupCep(cep);
  }

  @Post('geocode')
  @RequirePermissions('persons.read')
  geocode(@CurrentUser() _user: JwtUser, @Body() dto: GeocodeDto) {
    return this.locations.geocode(dto);
  }
}
