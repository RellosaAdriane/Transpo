import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1710000000000 implements MigrationInterface {
  name = 'InitialSchema1710000000000';
  async up(q: QueryRunner): Promise<void> {
    await q.query(
      `CREATE TABLE users (id int NOT NULL AUTO_INCREMENT, name varchar(100) NOT NULL, email varchar(190) NOT NULL, password_hash varchar(255) NOT NULL, role enum('passenger','driver','admin') NOT NULL DEFAULT 'passenger', available tinyint NOT NULL DEFAULT 0, phone varchar(30) NULL, license_number varchar(50) NULL, created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX IDX_users_email (email), UNIQUE INDEX IDX_users_license (license_number), PRIMARY KEY (id)) ENGINE=InnoDB`,
    );
    await q.query(
      `CREATE TABLE vehicles (id int NOT NULL AUTO_INCREMENT, plate varchar(20) NOT NULL, make varchar(60) NOT NULL, model varchar(60) NOT NULL, year int NOT NULL, owner_id int NOT NULL, created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX IDX_vehicles_plate (plate), PRIMARY KEY (id), CONSTRAINT FK_vehicles_owner FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE NO ACTION) ENGINE=InnoDB`,
    );
    await q.query(
      `CREATE TABLE rides (id int NOT NULL AUTO_INCREMENT, passenger_id int NOT NULL, driver_id int NULL, vehicle_id int NULL, pickup varchar(255) NOT NULL, destination varchar(255) NOT NULL, fare decimal(10,2) NULL, status enum('requested','accepted','in_progress','completed','cancelled') NOT NULL DEFAULT 'requested', created_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), INDEX IDX_rides_status_created (status, created_at), PRIMARY KEY (id), CONSTRAINT FK_rides_passenger FOREIGN KEY (passenger_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE NO ACTION, CONSTRAINT FK_rides_driver FOREIGN KEY (driver_id) REFERENCES users(id) ON DELETE RESTRICT ON UPDATE NO ACTION, CONSTRAINT FK_rides_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id) ON DELETE RESTRICT ON UPDATE NO ACTION) ENGINE=InnoDB`,
    );
    await q.query(
      `CREATE TABLE payments (id int NOT NULL AUTO_INCREMENT, ride_id int NOT NULL, amount decimal(10,2) NOT NULL, method enum('cash','card','gcash') NOT NULL, status enum('pending','paid','failed','refunded') NOT NULL DEFAULT 'pending', payment_datetime datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), updated_at datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), UNIQUE INDEX IDX_payments_ride (ride_id), PRIMARY KEY (id), CONSTRAINT FK_payments_ride FOREIGN KEY (ride_id) REFERENCES rides(id) ON DELETE RESTRICT ON UPDATE NO ACTION) ENGINE=InnoDB`,
    );
  }
  async down(q: QueryRunner): Promise<void> {
    await q.query('DROP TABLE payments');
    await q.query('DROP TABLE rides');
    await q.query('DROP TABLE vehicles');
    await q.query('DROP TABLE users');
  }
}
