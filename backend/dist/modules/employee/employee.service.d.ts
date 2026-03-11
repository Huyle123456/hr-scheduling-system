import { Repository } from 'typeorm';
import { Employee } from './employee.entity';
import { CreateEmployeeDto } from './dtos/create-employee.dto';
export declare class EmployeeService {
    private readonly repo;
    constructor(repo: Repository<Employee>);
    create(dto: CreateEmployeeDto): Promise<Employee>;
    findAll(): Promise<Employee[]>;
    count(): Promise<number>;
}
