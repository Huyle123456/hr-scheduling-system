import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Shift } from './shift.entity';

// Static seed data — 3 shifts are fixed per business requirements
const SEED_SHIFTS = [
  { id: 1, start_time: '09:00', end_time: '12:00' },
  { id: 2, start_time: '12:00', end_time: '15:00' },
  { id: 3, start_time: '15:00', end_time: '18:00' },
];

@Injectable()
export class ShiftService implements OnModuleInit {
  constructor(
    @InjectRepository(Shift)
    private readonly repo: Repository<Shift>,
  ) {}

  async onModuleInit() {
    for (const shift of SEED_SHIFTS) {
      await this.repo.upsert(shift, ['id']);
    }
  }

  findAll(): Promise<Shift[]> {
    return this.repo.find({ order: { id: 'ASC' } });
  }
}
