import { PartialType } from '@nestjs/mapped-types';
import { CreatePositionDto } from './create-position.dto';
import { IsOptional, IsUUID } from 'class-validator';

export class UpdatePositionDto extends PartialType(CreatePositionDto) {
  @IsOptional()
  @IsUUID()
  parentId?: string; // removed | null to match PartialType type
}
