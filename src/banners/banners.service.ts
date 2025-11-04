import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBannerDto } from './dto/create-banner.dto';
import { UpdateBannerDto } from './dto/update-banner.dto';

@Injectable()
export class BannersService {
  constructor(private prisma: PrismaService) {}

  async create(dto: CreateBannerDto) {
    return await this.prisma.banner.create({
      data: {
        ...dto,
        type: dto.type as any,
        roles: dto.roles as any,
        startDate: new Date(dto.startDate),
        endDate: new Date(dto.endDate),
      },
    });
  }

  async findAll() {
    return await this.prisma.banner.findMany({
      orderBy: { createdAt: 'desc' },
    });
  }

  async findActive(route?: string, userRole?: string) {
    const now = new Date();
    const where: any = {
      active: true,
      startDate: { lte: now },
      endDate: { gte: now },
    };

    if (route) {
      where.routes = {
        has: route,
      };
    }

    if (userRole) {
      where.roles = {
        has: userRole,
      };
    }

    return await this.prisma.banner.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const banner = await this.prisma.banner.findUnique({
      where: { id },
    });

    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    return banner;
  }

  async update(id: string, dto: UpdateBannerDto) {
    const banner = await this.prisma.banner.findUnique({
      where: { id },
    });

    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    const updateData: any = { ...dto };
    if (dto.startDate) {
      updateData.startDate = new Date(dto.startDate);
    }
    if (dto.endDate) {
      updateData.endDate = new Date(dto.endDate);
    }

    return await this.prisma.banner.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string) {
    const banner = await this.prisma.banner.findUnique({
      where: { id },
    });

    if (!banner) {
      throw new NotFoundException('Banner not found');
    }

    await this.prisma.banner.delete({
      where: { id },
    });

    return { message: 'Banner deleted successfully' };
  }
}
