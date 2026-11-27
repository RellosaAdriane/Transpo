import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import {
  AuthController,
  DriversController,
  PaymentsController,
  RidesController,
  UsersController,
  VehiclesController,
} from './app.controller.js';
import { AppService } from './app.service.js';
import { JwtGuard, RolesGuard } from './auth.js';
import { Payment, Ride, User, Vehicle } from './entities.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        type: 'mysql',
        host: c.get('DB_HOST', 'localhost'),
        port: c.get<number>('DB_PORT', 3306),
        username: c.get('DB_USER', 'root'),
        password: c.get('DB_PASSWORD', ''),
        database: c.get('DB_NAME', 'transportayo'),
        entities: [User, Vehicle, Ride, Payment],
        synchronize: false,
        migrations: ['dist/migrations/*.js'],
        migrationsRun: c.get('RUN_MIGRATIONS', 'false') === 'true',
        charset: 'utf8mb4',
      }),
    }),
    TypeOrmModule.forFeature([User, Vehicle, Ride, Payment]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (c: ConfigService) => ({
        secret: c.getOrThrow('JWT_SECRET'),
        signOptions: { expiresIn: c.get('JWT_EXPIRES_IN', '1h') },
      }),
    }),
  ],
  controllers: [
    AuthController,
    UsersController,
    VehiclesController,
    RidesController,
    DriversController,
    PaymentsController,
  ],
  providers: [AppService, JwtGuard, RolesGuard],
})
export class AppModule {}
