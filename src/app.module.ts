import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule } from '@nestjs/throttler';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { ScenesModule } from './scenes/scenes.module';
import { TasksModule } from './tasks/tasks.module';
import { ParticipationModule } from './participation/participation.module';
import { PointsModule } from './points/points.module';
import { BannersModule } from './banners/banners.module';
import { EmailTemplatesModule } from './email-templates/email-templates.module';
import { CampaignsModule } from './campaigns/campaigns.module';
import { NotificationsModule } from './notifications/notifications.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 10,
      },
    ]),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProjectsModule,
    ScenesModule,
    TasksModule,
    ParticipationModule,
    PointsModule,
    BannersModule,
    EmailTemplatesModule,
    CampaignsModule,
    NotificationsModule,
  ],
})
export class AppModule {}
