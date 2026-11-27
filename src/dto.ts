import {
  IsBoolean,
  IsEmail,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PaymentMethod, PaymentStatus, Role, RideStatus } from './entities.js';

export class RegisterDto {
  @IsString() @MinLength(2) @MaxLength(100) name: string;
  @IsEmail() @MaxLength(190) email: string;
  @IsString() @MinLength(8) @MaxLength(72) password: string;
  @IsOptional() @IsEnum([Role.Passenger, Role.Driver]) role?: Role;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @IsOptional() @IsString() @MaxLength(50) licenseNumber?: string;
}
export class LoginDto {
  @IsEmail() email: string;
  @IsString() password: string;
}
export class UserDto {
  @IsString() @MinLength(2) @MaxLength(100) name: string;
  @IsEmail() email: string;
  @IsString() @MinLength(8) @MaxLength(72) password: string;
  @IsOptional() @IsEnum([Role.Passenger, Role.Driver]) role?: Role;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @IsOptional() @IsString() @MaxLength(50) licenseNumber?: string;
}
export class UpdateUserDto {
  @IsOptional() @IsString() @MinLength(2) @MaxLength(100) name?: string;
  @IsOptional() @IsEmail() email?: string;
  @IsOptional() @IsString() @MinLength(8) @MaxLength(72) password?: string;
  @IsOptional() @IsEnum([Role.Passenger, Role.Driver]) role?: Role;
  @IsOptional() @IsString() @MaxLength(30) phone?: string;
  @IsOptional() @IsString() @MaxLength(50) licenseNumber?: string;
}
export class VehicleDto {
  @IsString() @MaxLength(20) plate: string;
  @IsString() @MaxLength(60) make: string;
  @IsString() @MaxLength(60) model: string;
  @IsInt() @Min(1990) @Max(new Date().getFullYear() + 1) year: number;
  @IsOptional() @IsInt() ownerId?: number;
}
export class UpdateVehicleDto {
  @IsOptional() @IsString() @MaxLength(20) plate?: string;
  @IsOptional() @IsString() @MaxLength(60) make?: string;
  @IsOptional() @IsString() @MaxLength(60) model?: string;
  @IsOptional()
  @IsInt()
  @Min(1990)
  @Max(new Date().getFullYear() + 1)
  year?: number;
}
export class RideDto {
  @IsString() @MinLength(3) @MaxLength(255) pickup: string;
  @IsString() @MinLength(3) @MaxLength(255) destination: string;
}
export class RideStatusDto {
  @IsEnum(RideStatus) status: RideStatus;
}
export class AvailabilityDto {
  @IsBoolean() available: boolean;
}
export class PaymentDto {
  @IsInt() @Min(1) rideId: number;
  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01) amount: number;
  @IsEnum(PaymentMethod) method: PaymentMethod;
}
export class PaymentStatusDto {
  @IsEnum(PaymentStatus) status: PaymentStatus;
}
export class FareDto {
  @IsNumber({ maxDecimalPlaces: 2 }) @Min(0.01) fare: number;
}
