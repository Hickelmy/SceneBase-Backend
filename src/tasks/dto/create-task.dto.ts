import { IsString, IsOptional, IsEnum, IsInt, Min, Max, MinLength, MaxLength } from 'class-validator';

export class CreateTaskDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @IsOptional()
  @IsString()
  @MaxLength(5000)
  description?: string;

  @IsEnum(['CONCEPT', 'MODELING', 'RIG', 'ANIMATION', 'AUDIO', 'SFX', 'COMPOSITING', 'RENDERING'])
  type: string;

  @IsInt()
  @Min(1)
  @Max(1000)
  points: number;
}
