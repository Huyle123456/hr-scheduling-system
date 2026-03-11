import { Controller, Post, Get, Body, HttpCode, HttpStatus } from '@nestjs/common';
import { EmployeeService } from './employee.service';
import { CreateEmployeeDto } from './dtos/create-employee.dto';

@Controller('employees')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() dto: CreateEmployeeDto) {
    const employee = await this.employeeService.create(dto);
    return { data: employee, message: 'Employee created' };
  }

  @Get()
  async findAll() {
    const employees = await this.employeeService.findAll();
    return { data: employees };
  }
}
