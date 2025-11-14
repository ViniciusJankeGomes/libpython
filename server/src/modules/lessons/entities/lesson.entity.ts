import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { LessonProgress } from './lesson-progress.entity';

export enum LessonType {
  VOCABULARY = 'vocabulary',
  LISTENING = 'listening',
  PHRASE = 'phrase',
  GRAMMAR = 'grammar',
  CONVERSATION = 'conversation',
}

@Entity('lessons')
export class Lesson {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  title: string;

  @Column({ type: 'text' })
  description: string;

  @Column({
    type: 'enum',
    enum: LessonType,
  })
  type: LessonType;

  @Column()
  language: string;

  @Column()
  level: string;

  @Column({ type: 'jsonb' })
  content: any;

  @Column({ nullable: true })
  audioUrl: string;

  @Column({ default: 10 })
  xpReward: number;

  @Column({ default: 0 })
  order: number;

  @Column({ default: true })
  isPublished: boolean;

  @OneToMany(() => LessonProgress, (progress) => progress.lesson)
  progress: LessonProgress[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
