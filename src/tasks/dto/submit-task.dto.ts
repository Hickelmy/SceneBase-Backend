import { IsObject, IsOptional, IsString } from 'class-validator';

export class SubmitTaskDto {
  @IsObject()
  delivery: any;
}
