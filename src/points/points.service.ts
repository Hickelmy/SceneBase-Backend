import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PointsService {
  constructor(private prisma: PrismaService) {}

  async getUserPoints(userId: string) {
    const participations = await this.prisma.participation.findMany({
      where: { userId },
      include: {
        task: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const total = participations.reduce((sum, p) => sum + p.points, 0);

    return {
      total,
      breakdown: participations.map((p) => ({
        taskId: p.taskId,
        taskName: p.task.name,
        points: p.points,
        date: p.createdAt,
      })),
    };
  }

  async getLeaderboard(limit: number = 100) {
    const users = await this.prisma.user.findMany({
      orderBy: { points: 'desc' },
      take: limit,
      select: {
        id: true,
        name: true,
        points: true,
      },
    });

    return users.map((user, index) => ({
      userId: user.id,
      userName: user.name,
      points: user.points,
      rank: index + 1,
    }));
  }
}
