import { IsString, IsOptional, IsEnum, IsBoolean, MinLength, MaxLength } from 'class-validator';

export class CreateProjectDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsEnum(['SHORT_FILM', 'SERIES', 'CLIP', 'FEATURE_FILM'])
  type: string;

  @IsOptional()
  @IsBoolean()
  isPublic?: boolean;
}
