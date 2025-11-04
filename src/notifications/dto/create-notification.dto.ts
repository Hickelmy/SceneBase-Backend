import { IsString, IsOptional, MinLength, MaxLength } from 'class-validator';

export class CreateNotificationDto {
  @IsString()
  @MinLength(3)
  @MaxLength(200)
  title: string;

  @IsString()
  @MinLength(10)
  message: string;

  @IsString()
  type: string;

  @IsString()
  receiverId: string;

  @IsOptional()
  @IsString()
  senderId?: string;
}
