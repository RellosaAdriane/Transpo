import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service.js';
import { CurrentUser, JwtGuard, Roles, RolesGuard } from './auth.js';
import type { Principal } from './auth.js';
import {
  AvailabilityDto,
  FareDto,
  LoginDto,
  PaymentDto,
  PaymentStatusDto,
  RegisterDto,
  RideDto,
  RideStatusDto,
  UpdateUserDto,
  UpdateVehicleDto,
  UserDto,
  VehicleDto,
} from './dto.js';
import { Role } from './entities.js';

@ApiTags('authentication')
@Controller('auth')
export class AuthController {
  constructor(private service: AppService) {}
  @Post('register')
  @ApiOperation({ summary: 'Register a passenger or driver' })
  register(@Body() dto: RegisterDto) {
    return this.service.register(dto);
  }
  @Post('login') @HttpCode(HttpStatus.OK) login(@Body() dto: LoginDto) {
    return this.service.login(dto.email, dto.password);
  }
  @Get('profile') @UseGuards(JwtGuard) @ApiBearerAuth() profile(
    @CurrentUser() p: Principal,
  ) {
    return this.service.profile(p);
  }
}

@ApiTags('users')
@Controller('users')
@UseGuards(JwtGuard, RolesGuard)
@ApiBearerAuth()
export class UsersController {
  constructor(private service: AppService) {}
  @Post() @Roles(Role.Admin) create(@Body() dto: UserDto) {
    return this.service.createUser(dto);
  }
  @Get() @Roles(Role.Admin) list() {
    return this.service.listUsers();
  }
  @Get(':id') async get(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() p: Principal,
  ) {
    if (p.role !== Role.Admin && p.sub !== id)
      throw new ForbiddenException('Account belongs to another user');
    return this.service.getUser(id);
  }
  @Put(':id') async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateUserDto,
    @CurrentUser() p: Principal,
  ) {
    if (p.role !== Role.Admin && p.sub !== id)
      throw new ForbiddenException('Account belongs to another user');
    return this.service.updateUser(id, dto, p.role === Role.Admin);
  }
  @Delete(':id')
  @Roles(Role.Admin)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number) {
    await this.service.deleteUser(id);
  }
}

@ApiTags('vehicles')
@Controller('vehicles')
@UseGuards(JwtGuard)
@ApiBearerAuth()
export class VehiclesController {
  constructor(private service: AppService) {}
  @Post() create(@CurrentUser() p: Principal, @Body() dto: VehicleDto) {
    return this.service.createVehicle(p, dto);
  }
  @Get() @Roles(Role.Admin) @UseGuards(RolesGuard) list() {
    return this.service.listVehicles();
  }
  @Get(':id') get(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() p: Principal,
  ) {
    return this.service.getVehicleFor(p, id);
  }
  @Patch(':id') update(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() p: Principal,
    @Body() dto: UpdateVehicleDto,
  ) {
    return this.service.updateVehicle(p, id, dto);
  }
  @Delete(':id') @HttpCode(HttpStatus.NO_CONTENT) async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() p: Principal,
  ) {
    await this.service.deleteVehicle(p, id);
  }
}

@ApiTags('rides')
@Controller('rides')
@UseGuards(JwtGuard)
@ApiBearerAuth()
export class RidesController {
  constructor(private service: AppService) {}
  @Post() request(@CurrentUser() p: Principal, @Body() dto: RideDto) {
    return this.service.requestRide(p, dto);
  }
  @Get() list(@CurrentUser() p: Principal) {
    return this.service.listRides(p);
  }
  @Get('history') history(@CurrentUser() p: Principal) {
    return this.service.rideHistory(p);
  }
  @Get(':id') get(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() p: Principal,
  ) {
    return this.service.getRide(p, id);
  }
  @Post(':id/accept') accept(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() p: Principal,
  ) {
    return this.service.acceptRide(p, id);
  }
  @Patch(':id/status') status(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() p: Principal,
    @Body() dto: RideStatusDto,
  ) {
    return this.service.setRideStatus(p, id, dto.status);
  }
  @Patch(':id/fare') @Roles(Role.Admin) @UseGuards(RolesGuard) setFare(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() p: Principal,
    @Body() dto: FareDto,
  ) {
    return this.service.setRideFare(p, id, dto.fare);
  }
  @Delete(':id')
  @Roles(Role.Admin)
  @UseGuards(RolesGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @Param('id', ParseIntPipe) id: number,
    @CurrentUser() p: Principal,
  ) {
    await this.service.deleteRide(p, id);
  }
}

@ApiTags('drivers')
@Controller('drivers')
@UseGuards(JwtGuard)
@ApiBearerAuth()
export class DriversController {
  constructor(private service: AppService) {}
  @Patch('availability') availability(
    @CurrentUser() p: Principal,
    @Body() dto: AvailabilityDto,
  ) {
    return this.service.setAvailability(p, dto.available);
  }
}

@ApiTags('payments')
@Controller('payments')
@UseGuards(JwtGuard)
@ApiBearerAuth()
export class PaymentsController {
  constructor(private service: AppService) {}
  @Post() create(@CurrentUser() p: Principal, @Body() dto: PaymentDto) {
    return this.service.createPayment(p, dto.rideId, dto);
  }
  @Get() list(@CurrentUser() p: Principal) {
    return this.service.listPayments(p);
  }
  @Get(':id') get(
    @CurrentUser() p: Principal,
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.getPayment(p, id);
  }
  @Patch(':id/status') @Roles(Role.Admin) @UseGuards(RolesGuard) update(
    @CurrentUser() p: Principal,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: PaymentStatusDto,
  ) {
    return this.service.updatePayment(p, id, dto.status);
  }
  @Delete(':id')
  @Roles(Role.Admin)
  @UseGuards(RolesGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(
    @CurrentUser() p: Principal,
    @Param('id', ParseIntPipe) id: number,
  ) {
    await this.service.deletePayment(p, id);
  }
}
