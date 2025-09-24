import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Position } from './position.entity';
import { CreatePositionDto } from './dto/create-position.dto';
import { UpdatePositionDto } from './dto/update-position.dto';

@Injectable()
export class PositionsService {
  constructor(
    @InjectRepository(Position)
    private readonly repo: Repository<Position>, // Inject TypeORM repository
  ) {}

  /** Create a new position */
  async create(dto: CreatePositionDto) {
    const pos = new Position();
    pos.name = dto.name;
    // Updated: description can now be null because entity column is nullable
    pos.description = dto.description ?? null;

    if (dto.parentId) {
      // If parentId is provided, find the parent position
      const parent = await this.repo.findOne({ where: { id: dto.parentId } });
      if (!parent) throw new NotFoundException('Parent position not found');
      pos.parent = parent;
    } else {
      // No parent => this is a root position (e.g., CEO)
      pos.parent = null;
    }

    return this.repo.save(pos);
  }

  /** Get all positions in a tree structure */
  async findAllTree(): Promise<Position[]> {
    const all = await this.repo.find({ relations: ['parent'] });

    // Map for quick lookup by ID, and add children arrays
    const map = new Map<string, Position & { children: Position[] }>();
    const roots: (Position & { children: Position[] })[] = [];

    all.forEach((p) => {
      map.set(p.id, { ...p, children: [] });
    });

    // Build tree by linking children to parents
    map.forEach((node) => {
      if (node.parent?.id) {
        const parentNode = map.get(node.parent.id);
        if (parentNode) {
          parentNode.children.push(node); // safe now
        }
      } else {
        roots.push(node); // Root positions (no parent)
      }
    });

    return roots;
  }

  /** Get a single position by ID, including parent and children */
  async findOne(id: string) {
    const pos = await this.repo.findOne({ where: { id }, relations: ['parent', 'children'] });
    if (!pos) throw new NotFoundException('Position not found');
    return pos;
  }

  /** Update an existing position */
  async update(id: string, dto: UpdatePositionDto) {
    const pos = await this.repo.findOne({ where: { id }, relations: ['parent'] });
    if (!pos) throw new NotFoundException('Position not found');

    if (dto.name) pos.name = dto.name;
    if (dto.description !== undefined) pos.description = dto.description ?? null;

    if (dto.parentId === undefined) {
      // Do nothing if parentId not provided
    } else if (dto.parentId === null) {
      // Remove parent => become root
      pos.parent = null;
    } else {
      // Reassign parent
      const parent = await this.repo.findOne({ where: { id: dto.parentId } });
      if (!parent) throw new NotFoundException('Parent position not found');
      pos.parent = parent;
    }

    return this.repo.save(pos);
  }

  /** Remove a position (only if it has no children) */
  async remove(id: string) {
    const pos = await this.repo.findOne({ where: { id }, relations: ['children'] });
    if (!pos) throw new NotFoundException('Position not found');

    if (pos.children && pos.children.length > 0) {
      throw new BadRequestException(
        'Cannot delete position with child positions. Remove or reassign children first.',
      );
    }

    await this.repo.remove(pos);
    return { deleted: true };
  }

  /** Get all direct children of a position */
  async findChildren(id: string): Promise<Position[]> {
    return this.repo.find({ where: { parent: { id } } });
  }
}
