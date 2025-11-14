import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToOne,
  OneToMany,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { Subscription } from '../../subscriptions/entities/subscription.entity';
import { LessonProgress } from '../../lessons/entities/lesson-progress.entity';
import { SrsCard } from '../../srs/entities/srs-card.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  email: string;

  @Column()
  @Exclude()
  password: string;

  @Column()
  name: string;

  @Column({ nullable: true })
  avatar: string;

  @Column({ default: 'en' })
  nativeLanguage: string;

  @Column({ default: 'es' })
  targetLanguage: string;

  @Column({ default: 'beginner' })
  level: string;

  @Column({ default: 0 })
  xp: number;

  @Column({ default: 1 })
  currentLevel: number;

  @Column({ default: 0 })
  streak: number;

  @Column({ type: 'date', nullable: true })
  lastActiveDate: Date;

  @Column({ nullable: true })
  googleId: string;

  @Column({ nullable: true })
  appleId: string;

  @Column({ default: false })
  isEmailVerified: boolean;

  @OneToOne(() => Subscription, (subscription) => subscription.user)
  subscription: Subscription;

  @OneToMany(() => LessonProgress, (progress) => progress.user)
  lessonProgress: LessonProgress[];

  @OneToMany(() => SrsCard, (card) => card.user)
  srsCards: SrsCard[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
