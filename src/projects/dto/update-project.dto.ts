import { IsString, IsOptional, IsEnum, IsBoolean, MinLength, MaxLength } from 'class-validator';

export class UpdateProjectDto {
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
  @IsEnum(['DRAFT', 'IN_PRODUCTION', 'COMPLETED'])
  status?: string;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}
