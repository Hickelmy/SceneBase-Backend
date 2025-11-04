import { IsString, IsOptional, IsEnum, IsInt, Min, Max, MinLength, MaxLength } from 'class-validator';

// UpdateTaskDto for task updates

export class UpdateTaskDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsOptional()
  @IsEnum(['OPEN', 'IN_PROGRESS', 'REVIEW', 'DONE', 'REJECTED'])
  status?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1000)
  points?: number;
}
