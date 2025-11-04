import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateProjectDto, directorId: string) {
    return await this.prisma.project.create({
      data: {
        ...dto,
        type: dto.type as any,
        directorId,
      },
      include: {
        director: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async findAll(
    userId: string,
    userRole: string,
    page: number = 1,
    limit: number = 20,
    status?: string,
    directorId?: string,
    mine?: boolean,
    isPublic?: boolean,
  ) {
    const skip = (page - 1) * limit;
    const where: any = {};

    if (status) {
      where.status = status;
    }

    if (directorId) {
      where.directorId = directorId;
    }

    if (mine === true && userRole === 'DIRECTOR') {
      where.directorId = userId;
    }

    if (isPublic === true) {
      where.isPublic = true;
    } else if (userRole !== 'ADMIN') {
      // Se não é admin, ver projetos públicos, próprios ou onde tem tasks
      const userTasks = await this.prisma.task.findMany({
        where: { assignedToId: userId },
        select: { scene: { select: { projectId: true } } },
      });

      const projectIds = userTasks.map((t) => t.scene.projectId);
      projectIds.push(userId); // projetos onde é diretor

      where.OR = [
        { isPublic: true },
        { directorId: userId },
        { id: { in: projectIds } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        skip,
        take: limit,
        include: {
          director: {
            select: {
              id: true,
              name: true,
            },
          },
          scenes: {
            include: {
              _count: {
                select: { tasks: true },
              },
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.project.count({ where }),
    ]);

    return {
      items: items.map((item) => {
        const { scenes, ...rest } = item;
        return {
          ...rest,
          scenesCount: scenes.length,
          tasksCount: scenes.reduce((sum, scene) => sum + scene._count.tasks, 0),
        };
      }),
      total,
      page,
      limit,
    };
  }

  async findOne(id: string, userId: string, userRole: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        director: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        scenes: {
          include: {
            _count: {
              select: { tasks: true },
            },
          },
          orderBy: { order: 'asc' },
        },
      },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    // Verificar permissão
    if (
      !project.isPublic &&
      project.directorId !== userId &&
      userRole !== 'ADMIN'
    ) {
      // Verificar se tem tasks no projeto
      const hasTasks = await this.prisma.task.findFirst({
        where: {
          scene: { projectId: id },
          assignedToId: userId,
        },
      });

      if (!hasTasks) {
        throw new ForbiddenException('You do not have access to this project');
      }
    }

    return project;
  }

  async update(id: string, dto: UpdateProjectDto, userId: string, userRole: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.directorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only update your own projects');
    }

    return await this.prisma.project.update({
      where: { id },
      data: dto as any,
      include: {
        director: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async remove(id: string, userId: string, userRole: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException('Project not found');
    }

    if (project.directorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only delete your own projects');
    }

    await this.prisma.project.delete({
      where: { id },
    });

    return { message: 'Project deleted successfully' };
  }
}
