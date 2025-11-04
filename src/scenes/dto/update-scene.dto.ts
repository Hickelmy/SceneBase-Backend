import { IsString, IsOptional, IsInt, Min, MinLength, MaxLength } from 'class-validator';

export class UpdateSceneDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(2000)
  description?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  order?: number;
}
