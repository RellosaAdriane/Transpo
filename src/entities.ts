import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

export enum Role {
  Passenger = 'passenger',
  Driver = 'driver',
  Admin = 'admin',
}
export enum RideStatus {
  Requested = 'requested',
  Accepted = 'accepted',
  InProgress = 'in_progress',
  Completed = 'completed',
  Cancelled = 'cancelled',
}
export enum PaymentStatus {
  Pending = 'pending',
  Paid = 'paid',
  Failed = 'failed',
  Refunded = 'refunded',
}
export enum PaymentMethod {
  Cash = 'cash',
  Card = 'card',
  GCash = 'gcash',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 100 }) name: string;
  @Index({ unique: true }) @Column({ length: 190 }) email: string;
  @Column({ name: 'password_hash', select: false }) passwordHash: string;
  @Column({ type: 'enum', enum: Role, default: Role.Passenger }) role: Role;
  @Column({ default: false }) available: boolean;
  @Column({ type: 'varchar', length: 30, nullable: true }) phone: string | null;
  @Column({ name: 'license_number', type: 'varchar', length: 50, nullable: true, unique: true })
  licenseNumber: string | null;
  @OneToMany(() => Vehicle, (vehicle) => vehicle.owner) vehicles: Vehicle[];
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

@Entity('vehicles')
export class Vehicle {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 20, unique: true }) plate: string;
  @Column({ length: 60 }) make: string;
  @Column({ length: 60 }) model: string;
  @Column({ type: 'int' }) year: number;
  @ManyToOne(() => User, (user) => user.vehicles, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'owner_id' })
  owner: User;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

@Entity('rides')
@Index(['status', 'createdAt'])
export class Ride {
  @PrimaryGeneratedColumn() id: number;
  @ManyToOne(() => User, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'passenger_id' })
  passenger: User;
  @ManyToOne(() => User, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'driver_id' })
  driver: User | null;
  @Column({ length: 255 }) pickup: string;
  @Column({ length: 255 }) destination: string;
  @Column({ type: 'decimal', precision: 10, scale: 2, nullable: true }) fare:
    number | null;
  @ManyToOne(() => Vehicle, { nullable: true, onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'vehicle_id' })
  vehicle: Vehicle | null;
  @Column({ type: 'enum', enum: RideStatus, default: RideStatus.Requested })
  status: RideStatus;
  @OneToOne(() => Payment, (payment) => payment.ride) payment: Payment | null;
  @CreateDateColumn({ name: 'created_at' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}

@Entity('payments')
export class Payment {
  @PrimaryGeneratedColumn() id: number;
  @OneToOne(() => Ride, (ride) => ride.payment, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'ride_id' })
  ride: Ride;
  @Column({ type: 'decimal', precision: 10, scale: 2 }) amount: number;
  @Column({ type: 'enum', enum: PaymentMethod }) method: PaymentMethod;
  @Column({ type: 'enum', enum: PaymentStatus, default: PaymentStatus.Pending })
  status: PaymentStatus;
  @CreateDateColumn({ name: 'payment_datetime' }) createdAt: Date;
  @UpdateDateColumn({ name: 'updated_at' }) updatedAt: Date;
}
