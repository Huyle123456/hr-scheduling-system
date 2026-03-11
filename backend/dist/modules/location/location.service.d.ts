import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { Location } from './location.entity';
export declare class LocationService implements OnModuleInit {
    private readonly repo;
    constructor(repo: Repository<Location>);
    onModuleInit(): Promise<void>;
    findAll(): Promise<Location[]>;
}
