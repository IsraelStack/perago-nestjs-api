import { IsNotEmpty, IsOptional, IsUUID } from 'class-validator';

export class CreatePositionDto {
  @IsNotEmpty()
  name: string;

  @IsOptional()
  description?: string;

  @IsOptional()
  @IsUUID()
  parentId?: string;
}
