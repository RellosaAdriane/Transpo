import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { compare, hash } from 'bcryptjs';
import { JwtService } from '@nestjs/jwt';
import {
  Payment,
  PaymentMethod,
  PaymentStatus,
  Ride,
  RideStatus,
  Role,
  User,
  Vehicle,
} from './entities.js';
import { Principal } from './auth.js';

@Injectable()
export class AppService {
  constructor(
    @InjectRepository(User) private users: Repository<User>,
    @InjectRepository(Vehicle) private vehicles: Repository<Vehicle>,
    @InjectRepository(Ride) private rides: Repository<Ride>,
    @InjectRepository(Payment) private payments: Repository<Payment>,
    private jwt: JwtService,
    private db: DataSource,
  ) {}
  private safe({ passwordHash: _passwordHash, ...user }: User) {
    return user;
  }
  async register(input: {
    name: string;
    email: string;
    password: string;
    role?: Role;
    phone?: string;
    licenseNumber?: string;
  }) {
    if (input.role === Role.Admin)
      throw new ForbiddenException(
        'Administrator accounts are provisioned out of band',
      );
    if (input.role === Role.Driver && !input.licenseNumber)
      throw new BadRequestException('Drivers must provide a license number');
    const user = this.users.create({
      name: input.name,
      email: input.email.toLowerCase(),
      passwordHash: await hash(input.password, 12),
      role: input.role ?? Role.Passenger,
      phone: input.phone ?? null,
      licenseNumber: input.licenseNumber ?? null,
    });
    try {
      await this.users.save(user);
    } catch {
      throw new ConflictException('Email or license already registered');
    }
    return this.safe(user);
  }
  async login(email: string, password: string) {
    const user = await this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .where('user.email = :email', { email: email.toLowerCase() })
      .getOne();
    if (!user || !(await compare(password, user.passwordHash)))
      throw new UnauthorizedException('Invalid email or password');
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    return {
      access_token: accessToken,
      token_type: 'Bearer',
      expires_in: process.env.JWT_EXPIRES_IN ?? '1h',
      user: this.safe(user),
    };
  }
  async profile(p: Principal) {
    return this.safe(await this.userOr404(p.sub));
  }
  async userOr404(id: number) {
    const u = await this.users.findOneBy({ id });
    if (!u) throw new NotFoundException('User not found');
    return u;
  }
  async listUsers() {
    return (await this.users.find()).map((u) => this.safe(u));
  }
  async getUser(id: number) {
    return this.safe(await this.userOr404(id));
  }
  async createUser(input: {
    name: string;
    email: string;
    password: string;
    role?: Role;
    phone?: string;
    licenseNumber?: string;
  }) {
    return this.register(input);
  }
  async updateUser(
    id: number,
    input: Partial<{
      name: string;
      email: string;
      password: string;
      role: Role;
      phone: string;
      licenseNumber: string;
    }>,
    canChangeRole = false,
  ) {
    const u = await this.userOr404(id);
    if (input.role === Role.Admin && u.role !== Role.Admin)
      throw new ForbiddenException(
        'Administrator role cannot be assigned via API',
      );
    if (input.role && !canChangeRole)
      throw new ForbiddenException('Role changes require administrator access');
    if (input.role === Role.Driver && !input.licenseNumber && !u.licenseNumber)
      throw new BadRequestException('Drivers must provide a license number');
    if (input.name !== undefined) u.name = input.name;
    if (input.email !== undefined) u.email = input.email.toLowerCase();
    if (input.password) u.passwordHash = await hash(input.password, 12);
    if (input.role) u.role = input.role;
    if (input.phone !== undefined) u.phone = input.phone;
    if (input.licenseNumber !== undefined)
      u.licenseNumber = input.licenseNumber;
    try {
      return this.safe(await this.users.save(u));
    } catch {
      throw new ConflictException('Email or license already registered');
    }
  }
  async deleteUser(id: number) {
    await this.userOr404(id);
    try {
      await this.users.delete(id);
    } catch {
      throw new ConflictException(
        'User has linked rides or vehicles and cannot be deleted',
      );
    }
  }
  private assertOwner(p: Principal, ownerId: number) {
    if (p.role !== Role.Admin && p.sub !== ownerId)
      throw new ForbiddenException('Resource belongs to another user');
  }
  async listVehicles() {
    return this.vehicles.find({ relations: { owner: true } });
  }
  async getVehicle(id: number) {
    const v = await this.vehicles.findOne({
      where: { id },
      relations: { owner: true },
    });
    if (!v) throw new NotFoundException('Vehicle not found');
    return v;
  }
  async getVehicleFor(p: Principal, id: number) {
    const v = await this.getVehicle(id);
    this.assertOwner(p, v.owner.id);
    return v;
  }
  async createVehicle(
    p: Principal,
    input: {
      plate: string;
      make: string;
      model: string;
      year: number;
      ownerId?: number;
    },
  ) {
    const ownerId = p.role === Role.Admin ? (input.ownerId ?? p.sub) : p.sub;
    this.assertOwner(p, ownerId);
    const owner = await this.userOr404(ownerId);
    if (owner.role !== Role.Driver)
      throw new BadRequestException('Vehicle owner must have driver role');
    try {
      return await this.vehicles.save(
        this.vehicles.create({ ...input, owner }),
      );
    } catch {
      throw new ConflictException('Vehicle plate already exists');
    }
  }
  async updateVehicle(
    p: Principal,
    id: number,
    input: Partial<{
      plate: string;
      make: string;
      model: string;
      year: number;
    }>,
  ) {
    const v = await this.getVehicle(id);
    this.assertOwner(p, v.owner.id);
    Object.assign(v, input);
    try {
      return await this.vehicles.save(v);
    } catch {
      throw new ConflictException('Vehicle plate already exists');
    }
  }
  async deleteVehicle(p: Principal, id: number) {
    const v = await this.getVehicle(id);
    this.assertOwner(p, v.owner.id);
    try {
      await this.vehicles.remove(v);
    } catch {
      throw new ConflictException(
        'Vehicle is attached to a ride and cannot be deleted',
      );
    }
  }
  async listRides(p: Principal) {
    if (p.role === Role.Admin)
      return this.rides.find({ relations: { passenger: true, driver: true } });
    return this.rides.find({
      where:
        p.role === Role.Driver
          ? { driver: { id: p.sub } }
          : { passenger: { id: p.sub } },
      relations: { passenger: true, driver: true },
    });
  }
  async getRide(p: Principal, id: number) {
    const r = await this.rides.findOne({
      where: { id },
      relations: { passenger: true, driver: true },
    });
    if (!r) throw new NotFoundException('Ride not found');
    if (
      p.role !== Role.Admin &&
      r.passenger.id !== p.sub &&
      r.driver?.id !== p.sub
    )
      throw new ForbiddenException('Ride belongs to another user');
    return r;
  }
  async requestRide(
    p: Principal,
    input: { pickup: string; destination: string },
  ) {
    if (p.role !== Role.Passenger)
      throw new ForbiddenException('Passengers request rides');
    const passenger = await this.userOr404(p.sub);
    return this.rides.save(
      this.rides.create({ ...input, passenger, status: RideStatus.Requested }),
    );
  }
  async acceptRide(p: Principal, id: number) {
    if (p.role !== Role.Driver)
      throw new ForbiddenException('Drivers accept rides');
    return this.db.transaction(async (manager) => {
      const ride = await manager
        .getRepository(Ride)
        .findOne({
          where: { id },
          lock: { mode: 'pessimistic_write' },
          relations: { passenger: true, driver: true },
        });
      if (!ride) throw new NotFoundException('Ride not found');
      if (ride.status !== RideStatus.Requested)
        throw new ConflictException('Ride is no longer available');
      const driver = await manager
        .getRepository(User)
        .findOne({ where: { id: p.sub }, lock: { mode: 'pessimistic_write' } });
      if (!driver || driver.role !== Role.Driver)
        throw new ForbiddenException();
      if (!driver.available)
        throw new ConflictException('Driver is unavailable');
      const vehicle = await manager
        .getRepository(Vehicle)
        .findOne({ where: { owner: { id: p.sub } } });
      if (!vehicle)
        throw new ConflictException(
          'Driver must register a vehicle before accepting rides',
        );
      const active = await manager.getRepository(Ride).countBy([
        { driver: { id: p.sub }, status: RideStatus.Accepted },
        { driver: { id: p.sub }, status: RideStatus.InProgress },
      ]);
      if (active)
        throw new ConflictException('Driver already has an active ride');
      ride.driver = driver;
      ride.vehicle = vehicle;
      ride.status = RideStatus.Accepted;
      driver.available = false;
      await manager.getRepository(User).save(driver);
      return manager.getRepository(Ride).save(ride);
    });
  }
  async setRideStatus(p: Principal, id: number, status: RideStatus) {
    return this.db.transaction(async (manager) => {
      const repo = manager.getRepository(Ride);
      const r = await repo.findOne({
        where: { id },
        lock: { mode: 'pessimistic_write' },
        relations: { passenger: true, driver: true },
      });
      if (!r) throw new NotFoundException('Ride not found');
      const passengerAction =
        status === RideStatus.Cancelled && r.passenger.id === p.sub;
      const driverAction = r.driver?.id === p.sub;
      const admin = p.role === Role.Admin;
      if (!passengerAction && !driverAction && !admin)
        throw new ForbiddenException(
          'Only ride participants may change status',
        );
      const allowed: Record<RideStatus, RideStatus[]> = {
        requested: [RideStatus.Cancelled, RideStatus.Accepted],
        accepted: [RideStatus.Cancelled, RideStatus.InProgress],
        in_progress: [RideStatus.Completed, RideStatus.Cancelled],
        completed: [],
        cancelled: [],
      };
      if (!allowed[r.status].includes(status))
        throw new ConflictException(
          `Cannot transition ride from ${r.status} to ${status}`,
        );
      if (status === RideStatus.Accepted)
        throw new BadRequestException('Use the accept ride action');
      if (status === RideStatus.InProgress && !driverAction && !admin)
        throw new ForbiddenException(
          'Only the assigned driver can start the ride',
        );
      if (status === RideStatus.Completed && !driverAction && !admin)
        throw new ForbiddenException(
          'Only the assigned driver can complete the ride',
        );
      r.status = status;
      if (
        r.driver &&
        (status === RideStatus.Completed || status === RideStatus.Cancelled)
      ) {
        const d = await manager
          .getRepository(User)
          .findOne({
            where: { id: r.driver.id },
            lock: { mode: 'pessimistic_write' },
          });
        if (d) d.available = true;
      }
      return repo.save(r);
    });
  }
  async deleteRide(p: Principal, id: number) {
    const r = await this.getRide(p, id);
    if (p.role !== Role.Admin)
      throw new ForbiddenException(
        'Only administrators can delete ride records',
      );
    if ([RideStatus.Accepted, RideStatus.InProgress].includes(r.status))
      throw new ConflictException('Active rides cannot be deleted');
    if (await this.payments.existsBy({ ride: { id } }))
      throw new ConflictException(
        'Ride with a payment record cannot be deleted',
      );
    await this.rides.remove(r);
  }
  async setRideFare(p: Principal, id: number, fare: number) {
    if (p.role !== Role.Admin)
      throw new ForbiddenException('Only administrators can set fares');
    const r = await this.rides.findOneBy({ id });
    if (!r) throw new NotFoundException('Ride not found');
    if (r.status !== RideStatus.Requested)
      throw new ConflictException(
        'Fare can only be set before ride acceptance',
      );
    r.fare = fare;
    return this.rides.save(r);
  }
  async setAvailability(p: Principal, available: boolean) {
    if (p.role !== Role.Driver) throw new ForbiddenException('Drivers only');
    await this.db.transaction(async (manager) => {
      const users = manager.getRepository(User);
      const driver = await users.findOne({
        where: { id: p.sub },
        lock: { mode: 'pessimistic_write' },
      });
      if (!driver) throw new NotFoundException('Driver not found');
      const active = await manager.getRepository(Ride).countBy([
        { driver: { id: p.sub }, status: RideStatus.Accepted },
        { driver: { id: p.sub }, status: RideStatus.InProgress },
      ]);
      if (active)
        throw new ConflictException(
          'Cannot change availability during an active ride',
        );
      driver.available = available;
      await users.save(driver);
    });
    return this.profile(p);
  }
  async rideHistory(p: Principal) {
    return this.listRides(p);
  }

  async listPayments(p: Principal) {
    if (p.role === Role.Admin)
      return this.payments.find({
        relations: { ride: { passenger: true, driver: true } },
      });
    return this.payments
      .createQueryBuilder('payment')
      .leftJoinAndSelect('payment.ride', 'ride')
      .leftJoinAndSelect('ride.passenger', 'passenger')
      .leftJoinAndSelect('ride.driver', 'driver')
      .where('passenger.id = :id OR driver.id = :id', { id: p.sub })
      .getMany();
  }
  async getPayment(p: Principal, id: number) {
    const payment = await this.payments.findOne({
      where: { id },
      relations: { ride: { passenger: true, driver: true } },
    });
    if (!payment) throw new NotFoundException('Payment not found');
    if (
      p.role !== Role.Admin &&
      payment.ride.passenger.id !== p.sub &&
      payment.ride.driver?.id !== p.sub
    )
      throw new ForbiddenException('Payment belongs to another ride');
    return payment;
  }
  async createPayment(
    p: Principal,
    rideId: number,
    input: { amount: number; method: PaymentMethod },
  ) {
    if (p.role !== Role.Passenger)
      throw new ForbiddenException('Passenger creates a payment');
    const ride = await this.rides.findOne({
      where: { id: rideId },
      relations: { passenger: true },
    });
    if (!ride) throw new NotFoundException('Ride not found');
    this.assertOwner(p, ride.passenger.id);
    if (ride.status !== RideStatus.Completed)
      throw new ConflictException('Only completed rides can be paid');
    if (ride.fare === null)
      throw new ConflictException('Ride fare has not been set');
    if (Number(input.amount) !== Number(ride.fare))
      throw new BadRequestException('Payment amount must match ride fare');
    if (await this.payments.existsBy({ ride: { id: rideId } }))
      throw new ConflictException('Ride already has a payment');
    try {
      return await this.payments.save(
        this.payments.create({ ...input, status: PaymentStatus.Pending, ride }),
      );
    } catch {
      throw new ConflictException('Ride already has a payment');
    }
  }
  async updatePayment(p: Principal, id: number, status: PaymentStatus) {
    if (p.role !== Role.Admin)
      throw new ForbiddenException(
        'Only administrators can update payment status',
      );
    const payment = await this.getPayment(p, id);
    const allowed =
      payment.status === PaymentStatus.Pending
        ? [PaymentStatus.Paid, PaymentStatus.Failed]
        : payment.status === PaymentStatus.Paid
          ? [PaymentStatus.Refunded]
          : [];
    if (!allowed.includes(status))
      throw new ConflictException('Payment status cannot be changed');
    payment.status = status;
    return this.payments.save(payment);
  }
  async deletePayment(p: Principal, id: number) {
    if (p.role !== Role.Admin)
      throw new ForbiddenException('Only administrators can delete payments');
    const payment = await this.getPayment(p, id);
    if ([PaymentStatus.Paid, PaymentStatus.Refunded].includes(payment.status))
      throw new ConflictException(
        'Paid/refunded payment records are retained for audit',
      );
    await this.payments.remove(payment);
  }
}
