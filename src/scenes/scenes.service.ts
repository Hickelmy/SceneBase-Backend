import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSceneDto } from './dto/create-scene.dto';
import { UpdateSceneDto } from './dto/update-scene.dto';

@Injectable()
export class ScenesService {
  constructor(private prisma: PrismaService) {}

  async create(projectId: string, dto: CreateSceneDto, userId: string, userRole: string) {
    // Verificar se projeto existe e se usuário tem permissão
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.directorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only create scenes in your own projects');
    }

    return await this.prisma.scene.create({
      data: {
        ...dto,
        projectId,
      },
    });
  }

  async findAll(projectId: string) {
    return await this.prisma.scene.findMany({
      where: { projectId },
      include: {
        _count: {
          select: { tasks: true },
        },
      },
      orderBy: { order: 'asc' },
    });
  }

  async findOne(id: string) {
    const scene = await this.prisma.scene.findUnique({
      where: { id },
      include: {
        project: true,
        tasks: true,
      },
    });

    if (!scene) {
      throw new NotFoundException('Scene not found');
    }

    return scene;
  }

  async update(id: string, dto: UpdateSceneDto, userId: string, userRole: string) {
    const scene = await this.prisma.scene.findUnique({
      where: { id },
      include: { project: true },
    });

    if (!scene) {
      throw new NotFoundException('Scene not found');
    }

    if (scene.project.directorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only update scenes in your own projects');
    }

    return await this.prisma.scene.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string, userId: string, userRole: string) {
    const scene = await this.prisma.scene.findUnique({
      where: { id },
      include: { project: true },
    });

    if (!scene) {
      throw new NotFoundException('Scene not found');
    }

    if (scene.project.directorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only delete scenes in your own projects');
    }

    await this.prisma.scene.delete({
      where: { id },
    });

    return { message: 'Scene deleted successfully' };
  }
}
