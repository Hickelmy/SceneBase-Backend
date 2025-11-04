import { IsString, IsOptional, IsEnum, MinLength, MaxLength } from 'class-validator';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name?: string;

  @IsOptional()
  @IsEnum(['LIGHT', 'DARK', 'AUTO'])
  theme?: string;

  @IsOptional()
  @IsEnum(['USER', 'ARTIST', 'DIRECTOR', 'ADMIN'])
  role?: string;
}
