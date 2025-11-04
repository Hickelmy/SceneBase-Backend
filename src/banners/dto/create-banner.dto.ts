import { IsString, IsEnum, IsArray, IsDateString, IsBoolean, IsOptional, MinLength, MaxLength } from 'class-validator';

export class CreateBannerDto {
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title: string;

  @IsString()
  @MinLength(10)
  content: string;

  @IsOptional()
  @IsEnum(['INFO', 'WARNING', 'PROMO'])
  type?: string;

  @IsArray()
  @IsString({ each: true })
  routes: string[];

  @IsArray()
  @IsEnum(['USER', 'ARTIST', 'DIRECTOR', 'ADMIN'], { each: true })
  roles: string[];

  @IsDateString()
  startDate: string;

  @IsDateString()
  endDate: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;
}
