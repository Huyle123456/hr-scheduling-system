import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Unique,
} from 'typeorm';
import { Employee } from '../employee/employee.entity';
import { Location } from '../location/location.entity';
import { Shift } from '../shift/shift.entity';

// One employee gets exactly one shift per day — enforced at DB level
@Entity('schedules')
@Unique(['employee', 'date'])
export class Schedule {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 10 })
  date: string; // ISO 8601: "2026-03-11"

  @ManyToOne(() => Employee, (emp) => emp.schedules, { nullable: false })
  @JoinColumn({ name: 'employee_id' })
  employee: Employee;

  @ManyToOne(() => Location, (loc) => loc.schedules, { nullable: false })
  @JoinColumn({ name: 'location_id' })
  location: Location;

  @ManyToOne(() => Shift, (shift) => shift.schedules, { nullable: false })
  @JoinColumn({ name: 'shift_id' })
  shift: Shift;
}
