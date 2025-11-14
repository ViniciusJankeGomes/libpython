import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';

@Entity('srs_cards')
export class SrsCard {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => User, (user) => user.srsCards)
  @JoinColumn({ name: 'userId' })
  user: User;

  @Column()
  front: string;

  @Column({ type: 'text' })
  back: string;

  @Column({ nullable: true })
  context: string;

  @Column({ default: 0 })
  interval: number;

  @Column({ default: 0 })
  repetitions: number;

  @Column({ type: 'decimal', precision: 5, scale: 2, default: 2.5 })
  easeFactor: number;

  @Column({ type: 'timestamp' })
  nextReviewDate: Date;

  @Column({ type: 'timestamp', nullable: true })
  lastReviewedAt: Date;

  @Column({ default: 0 })
  totalReviews: number;

  @Column({ default: 0 })
  correctReviews: number;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
