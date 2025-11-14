import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { SubscriptionsModule } from './modules/subscriptions/subscriptions.module';
import { LessonsModule } from './modules/lessons/lessons.module';
import { SrsModule } from './modules/srs/srs.module';
import { ChatModule } from './modules/chat/chat.module';
import { PronunciationModule } from './modules/pronunciation/pronunciation.module';
import { MetricsModule } from './modules/metrics/metrics.module';
import { typeOrmConfig } from './config/typeorm.config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '../.env',
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => typeOrmConfig(configService),
      inject: [ConfigService],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    AuthModule,
    UsersModule,
    SubscriptionsModule,
    LessonsModule,
    SrsModule,
    ChatModule,
    PronunciationModule,
    MetricsModule,
  ],
})
export class AppModule {}
