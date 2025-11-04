import { IsString, IsArray, IsOptional, MinLength, MaxLength } from 'class-validator';

export class CreateEmailTemplateDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @IsString()
  @MinLength(3)
  @MaxLength(200)
  subject: string;

  @IsString()
  @MinLength(10)
  body: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  variables?: string[];
}
