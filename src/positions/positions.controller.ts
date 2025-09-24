import { Controller, Get, Post, Patch, Delete, Param, Body } from '@nestjs/common';
import { PositionsService } from './positions.service';
import { CreatePositionDto } from './dto/create-position.dto';
import { UpdatePositionDto } from './dto/update-position.dto';

/**
 * PositionsController handles all HTTP requests for managing positions
 */
@Controller('positions')
export class PositionsController {
  constructor(private readonly positionsService: PositionsService) {}

  /** Create a new position */
  @Post()
  create(@Body() dto: CreatePositionDto) {
    return this.positionsService.create(dto);
  }

  /** Get all positions in a hierarchical tree */
  @Get()
  findAllTree() {
    return this.positionsService.findAllTree();
  }

  /** Get a single position by ID */
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.positionsService.findOne(id);
  }

  /** Get all children of a specific position */
  @Get(':id/children')
  findChildren(@Param('id') id: string) {
    return this.positionsService.findChildren(id);
  }

  /** Update a position */
  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdatePositionDto) {
    return this.positionsService.update(id, dto);
  }

  /** Remove a position (must have no children) */
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.positionsService.remove(id);
  }
}
