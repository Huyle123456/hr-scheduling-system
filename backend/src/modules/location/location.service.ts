import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Location } from './location.entity';

// Static seed data — 3 locations are fixed for the system
const SEED_LOCATIONS = [
  { id: 1, name: 'Office A' },
  { id: 2, name: 'Office B' },
  { id: 3, name: 'Office C' },
];

@Injectable()
export class LocationService implements OnModuleInit {
  constructor(
    @InjectRepository(Location)
    private readonly repo: Repository<Location>,
  ) {}

  // Upsert on startup so the DB is always ready without a separate seed script
  async onModuleInit() {
    for (const loc of SEED_LOCATIONS) {
      await this.repo.upsert(loc, ['id']);
    }
  }

  findAll(): Promise<Location[]> {
    return this.repo.find({ order: { id: 'ASC' } });
  }
}
