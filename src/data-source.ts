import 'reflect-metadata';
import 'dotenv/config';
import { DataSource } from 'typeorm';
import { Payment, Ride, User, Vehicle } from './entities.js';
import { InitialSchema1710000000000 } from './migrations/1710000000000-InitialSchema.js';

export default new DataSource({
  type: 'mysql',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 3306),
  username: process.env.DB_USER ?? 'root',
  password: process.env.DB_PASSWORD ?? '',
  database: process.env.DB_NAME ?? 'transportayo',
  entities: [User, Vehicle, Ride, Payment],
  migrations: [InitialSchema1710000000000],
  synchronize: false,
  charset: 'utf8mb4',
});
