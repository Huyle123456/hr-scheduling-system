import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Shift } from './shift.entity';
export declare class ShiftService implements OnModuleInit {
    private readonly repo;
    constructor(repo: Repository<Shift>);
    onModuleInit(): Promise<void>;
    findAll(): Promise<Shift[]>;
}
