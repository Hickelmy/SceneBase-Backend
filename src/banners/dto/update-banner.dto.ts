import { IsString, IsEnum, IsArray, IsDateString, IsBoolean, IsOptional, MinLength, MaxLength } from 'class-validator';

export class UpdateBannerDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title?: string;

  @IsOptional()
  @IsString()
  @MinLength(10)
  content?: string;

  @IsOptional()
  @IsEnum(['INFO', 'WARNING', 'PROMO'])
  type?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  routes?: string[];

  @IsOptional()
  @IsArray()
  @IsEnum(['USER', 'ARTIST', 'DIRECTOR', 'ADMIN'], { each: true })
  roles?: string[];

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
