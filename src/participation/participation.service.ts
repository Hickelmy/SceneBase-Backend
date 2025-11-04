import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ParticipationService {
  constructor(private prisma: PrismaService) {}

  async create(userId: string, taskId: string, points: number) {
    // Verificar se já existe participação
    const existing = await this.prisma.participation.findUnique({
      where: {
        userId_taskId: {
          userId,
          taskId,
        },
      },
    });

    if (existing) {
      return existing;
    }

    // Criar participação
    const participation = await this.prisma.participation.create({
      data: {
        userId,
        taskId,
        points,
      },
    });

    // Atualizar pontos do usuário
    await this.prisma.user.update({
      where: { id: userId },
      data: {
        points: {
          increment: points,
        },
      },
    });

    return participation;
  }
}
