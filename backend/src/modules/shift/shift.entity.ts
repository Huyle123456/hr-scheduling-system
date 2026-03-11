import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Schedule } from '../schedule/schedule.entity';

@Entity('shifts')
export class Shift {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'varchar', length: 5 })
  start_time: string; // e.g. "09:00"

  @Column({ type: 'varchar', length: 5 })
  end_time: string; // e.g. "12:00"

  @OneToMany(() => Schedule, (schedule) => schedule.shift)
  schedules: Schedule[];
}
