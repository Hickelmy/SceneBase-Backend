import { Injectable, NotFoundException, ForbiddenException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AssignTaskDto } from './dto/assign-task.dto';
import { SubmitTaskDto } from './dto/submit-task.dto';
import { ParticipationService } from '../participation/participation.service';

@Injectable()
export class TasksService {
  constructor(
    private prisma: PrismaService,
    private participationService: ParticipationService,
  ) {}

  async create(sceneId: string, dto: CreateTaskDto, userId: string, userRole: string) {
    const scene = await this.prisma.scene.findUnique({
      where: { id: sceneId },
      include: { project: true },
    });

    if (!scene) {
      throw new NotFoundException('Scene not found');
    }

    if (scene.project.directorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only create tasks in your own projects');
    }

    return await this.prisma.task.create({
      data: {
        ...dto,
        type: dto.type as any,
        sceneId,
      },
    });
  }

  async findAll(sceneId?: string, assignedToId?: string) {
    const where: any = {};
    if (sceneId) where.sceneId = sceneId;
    if (assignedToId) where.assignedToId = assignedToId;

    return await this.prisma.task.findMany({
      where,
      include: {
        scene: {
          include: {
            project: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        assignedTo: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  async findOne(id: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        scene: {
          include: {
            project: true,
          },
        },
        assignedTo: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    return task;
  }

  async update(id: string, dto: UpdateTaskDto, userId: string, userRole: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        scene: {
          include: {
            project: true,
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.scene.project.directorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only update tasks in your own projects');
    }

    return await this.prisma.task.update({
      where: { id },
      data: dto as any,
    });
  }

  async assign(id: string, dto: AssignTaskDto, userId: string, userRole: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        scene: {
          include: {
            project: true,
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.scene.project.directorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only assign tasks in your own projects');
    }

    return await this.prisma.task.update({
      where: { id },
      data: {
        assignedToId: dto.userId,
        status: 'OPEN',
      },
    });
  }

  async start(id: string, userId: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.assignedToId !== userId) {
      throw new ForbiddenException('You can only start tasks assigned to you');
    }

    if (task.status !== 'OPEN') {
      throw new BadRequestException('Task must be open to start');
    }

    return await this.prisma.task.update({
      where: { id },
      data: {
        status: 'IN_PROGRESS',
      },
    });
  }

  async submit(id: string, dto: SubmitTaskDto, userId: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.assignedToId !== userId) {
      throw new ForbiddenException('You can only submit tasks assigned to you');
    }

    if (task.status !== 'IN_PROGRESS') {
      throw new BadRequestException('Task must be in progress to submit');
    }

    return await this.prisma.task.update({
      where: { id },
      data: {
        delivery: dto.delivery,
        status: 'REVIEW',
      },
    });
  }

  async approve(id: string, userId: string, userRole: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        scene: {
          include: {
            project: true,
          },
        },
        assignedTo: true,
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.scene.project.directorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only approve tasks in your own projects');
    }

    if (task.status !== 'REVIEW') {
      throw new BadRequestException('Task must be in review to approve');
    }

    // Criar participação e adicionar pontos
    if (task.assignedToId) {
      await this.participationService.create(task.assignedToId, task.id, task.points);
    }

    return await this.prisma.task.update({
      where: { id },
      data: {
        status: 'DONE',
      },
    });
  }

  async reject(id: string, reason: string, userId: string, userRole: string) {
    const task = await this.prisma.task.findUnique({
      where: { id },
      include: {
        scene: {
          include: {
            project: true,
          },
        },
      },
    });

    if (!task) {
      throw new NotFoundException('Task not found');
    }

    if (task.scene.project.directorId !== userId && userRole !== 'ADMIN') {
      throw new ForbiddenException('You can only reject tasks in your own projects');
    }

    return await this.prisma.task.update({
      where: { id },
      data: {
        status: 'REJECTED',
        delivery: {
          ...(task.delivery as any),
          rejectionReason: reason,
        },
      },
    });
  }
}
