import { EmployeeService } from './employee.service';
import { CreateEmployeeDto } from './dtos/create-employee.dto';
export declare class EmployeeController {
    private readonly employeeService;
    constructor(employeeService: EmployeeService);
    create(dto: CreateEmployeeDto): Promise<{
        data: import("./employee.entity").Employee;
        message: string;
    }>;
    findAll(): Promise<{
        data: import("./employee.entity").Employee[];
    }>;
}
