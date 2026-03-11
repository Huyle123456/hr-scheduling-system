import { IsDateString, IsOptional } from 'class-validator';

export class GenerateScheduleDto {
  @IsOptional()
  @IsDateString()
  start_date?: string; // Defaults to today if not provided
}
