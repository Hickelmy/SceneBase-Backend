import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateEmailTemplateDto } from './dto/create-email-template.dto';
import { UpdateEmailTemplateDto } from './dto/update-email-template.dto';

@Injectable()
export class EmailTemplatesService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateEmailTemplateDto) {
    // Verificar se nome já existe
    const existing = await this.prisma.emailTemplate.findUnique({
      where: { name: dto.name },
    });

    if (existing) {
      throw new ConflictException('Email template with this name already exists');
    }

    return await this.prisma.emailTemplate.create({
      data: dto,
    });
  }

  async findAll() {
    return await this.prisma.emailTemplate.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const template = await this.prisma.emailTemplate.findUnique({
      where: { id },
      include: {
        campaigns: true,
      },
    });

    if (!template) {
      throw new NotFoundException('Email template not found');
    }

    return template;
  }

  async update(id: string, dto: UpdateEmailTemplateDto) {
    const template = await this.prisma.emailTemplate.findUnique({
      where: { id },
    });

    if (!template) {
      throw new NotFoundException('Email template not found');
    }

    // Se está mudando o nome, verificar se já existe outro com esse nome
    if (dto.name && dto.name !== template.name) {
      const existing = await this.prisma.emailTemplate.findUnique({
        where: { name: dto.name },
      });

      if (existing) {
        throw new ConflictException('Email template with this name already exists');
      }
    }

    return await this.prisma.emailTemplate.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    const template = await this.prisma.emailTemplate.findUnique({
      where: { id },
      include: {
        campaigns: true,
      },
    });

    if (!template) {
      throw new NotFoundException('Email template not found');
    }

    // Verificar se tem campanhas associadas
    if (template.campaigns.length > 0) {
      throw new ConflictException('Cannot delete template with associated campaigns');
    }

    await this.prisma.emailTemplate.delete({
      where: { id },
    });

    return { message: 'Email template deleted successfully' };
  }
}
