import { IsString, IsObject, IsOptional, IsDateString, MinLength, MaxLength } from 'class-validator';

export class CreateCampaignDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @IsString()
  templateId: string;

  @IsObject()
  filters: Record<string, any>;

  @IsOptional()
  @IsDateString()
  scheduledAt?: string;
}
