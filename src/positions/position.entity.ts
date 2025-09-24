import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, OneToMany } from 'typeorm';

@Entity()
export class Position {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @ManyToOne(() => Position, (position) => position.children, { nullable: true })
  parent?: Position | null;

  @OneToMany(() => Position, (position) => position.parent)
  children?: Position[];
}
