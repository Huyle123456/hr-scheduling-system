import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { Employee } from '../modules/employee/employee.entity';
import { Location } from '../modules/location/location.entity';
import { Shift } from '../modules/shift/shift.entity';
import { Schedule } from '../modules/schedule/schedule.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (config: ConfigService) => ({
        type: 'better-sqlite3',
        database: config.get<string>('dbPath'),
        entities: [Employee, Location, Shift, Schedule],
        synchronize: true, // Auto-creates tables in dev; use migrations in prod
      }),
      inject: [ConfigService],
    }),
  ],
})
export class DatabaseModule {}
