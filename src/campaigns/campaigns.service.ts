import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';

@Injectable()
export class CampaignsService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateCampaignDto) {
    // Verificar se template existe
    const template = await this.prisma.emailTemplate.findUnique({
      where: { id: dto.templateId },
    });

    if (!template) {
      throw new NotFoundException('Email template not found');
    }

    return await this.prisma.emailCampaign.create({
      data: {
        ...dto,
        scheduledAt: dto.scheduledAt ? new Date(dto.scheduledAt) : null,
      },
      include: {
        template: true,
      },
    });
  }

  async findAll() {
    return await this.prisma.emailCampaign.findMany({
      include: {
        template: {
          select: {
            id: true,
            name: true,
            subject: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const campaign = await this.prisma.emailCampaign.findUnique({
      where: { id },
      include: {
        template: true,
      },
    });

    if (!campaign) {
      throw new NotFoundException('Email campaign not found');
    }

    return campaign;
  }

  async update(id: string, dto: UpdateCampaignDto) {
    const campaign = await this.prisma.emailCampaign.findUnique({
      where: { id },
    });

    if (!campaign) {
      throw new NotFoundException('Email campaign not found');
    }

    if (campaign.sent) {
      throw new BadRequestException('Cannot update a campaign that has already been sent');
    }

    // Se está mudando o template, verificar se existe
    if (dto.templateId) {
      const template = await this.prisma.emailTemplate.findUnique({
        where: { id: dto.templateId },
      });

      if (!template) {
        throw new NotFoundException('Email template not found');
      }
    }

    const updateData: any = { ...dto };
    if (dto.scheduledAt !== undefined) {
      updateData.scheduledAt = dto.scheduledAt ? new Date(dto.scheduledAt) : null;
    }

    return await this.prisma.emailCampaign.update({
      where: { id },
      data: updateData,
      include: {
        template: true,
      },
    });
  }

  async remove(id: string) {
    const campaign = await this.prisma.emailCampaign.findUnique({
      where: { id },
    });

    if (!campaign) {
      throw new NotFoundException('Email campaign not found');
    }

    await this.prisma.emailCampaign.delete({
      where: { id },
    });

    return { message: 'Email campaign deleted successfully' };
  }

  async send(id: string) {
    const campaign = await this.prisma.emailCampaign.findUnique({
      where: { id },
      include: {
        template: true,
      },
    });

    if (!campaign) {
      throw new NotFoundException('Email campaign not found');
    }

    if (campaign.sent) {
      throw new BadRequestException('Campaign has already been sent');
    }

    // Filtrar usuários baseado nos filtros da campanha
    const users = await this.getUsersByFilters(campaign.filters as any);

    // TODO: Implementar lógica de envio de emails
    // Por enquanto, apenas marcar como enviado
    // Em produção, isso deveria usar uma fila (RabbitMQ, Bull, etc.)
    // e processar o envio de emails assincronamente

    await this.prisma.emailCampaign.update({
      where: { id },
      data: {
        sent: true,
        sentAt: new Date(),
      },
    });

    return {
      message: 'Campaign sent successfully',
      recipientsCount: users.length,
    };
  }

  private async getUsersByFilters(filters: {
    roles?: string[];
    minPoints?: number;
    projectIds?: string[];
  }) {
    const where: any = {};

    if (filters.roles && filters.roles.length > 0) {
      where.role = { in: filters.roles };
    }

    if (filters.minPoints !== undefined) {
      where.points = { gte: filters.minPoints };
    }

    let users = await this.prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
      },
    });

    // Se há filtro por projetos, filtrar usuários que participaram desses projetos
    if (filters.projectIds && filters.projectIds.length > 0) {
      const participations = await this.prisma.participation.findMany({
        where: {
          task: {
            scene: {
              projectId: { in: filters.projectIds },
            },
          },
        },
        select: {
          userId: true,
        },
        distinct: ['userId'],
      });

      const userIds = participations.map((p) => p.userId);
      users = users.filter((u) => userIds.includes(u.id));
    }

    return users;
  }
}
