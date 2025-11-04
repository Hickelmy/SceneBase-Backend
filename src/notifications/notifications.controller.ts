import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { JwtAuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  async findAll(
    @CurrentUser() user: any,
    @Query('read') read?: string,
  ) {
    const readFilter = read === 'true' ? true : read === 'false' ? false : undefined;
    return {
      data: await this.notificationsService.findAll(user.id, readFilter),
    };
  }

  @Get('unread/count')
  async getUnreadCount(@CurrentUser() user: any) {
    return {
      data: await this.notificationsService.getUnreadCount(user.id),
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return {
      data: await this.notificationsService.findOne(id, user.id),
    };
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'DIRECTOR')
  async create(@Body() dto: CreateNotificationDto, @CurrentUser() user: any) {
    // Se não há senderId, usar o usuário atual como sender
    if (!dto.senderId) {
      dto.senderId = user.id;
    }

    return {
      data: await this.notificationsService.create(dto),
    };
  }

  @Post(':id/read')
  @HttpCode(HttpStatus.OK)
  async markAsRead(@Param('id') id: string, @CurrentUser() user: any) {
    return {
      data: await this.notificationsService.markAsRead(id, user.id),
    };
  }

  @Post('read-all')
  @HttpCode(HttpStatus.OK)
  async markAllAsRead(@CurrentUser() user: any) {
    return await this.notificationsService.markAllAsRead(user.id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return await this.notificationsService.remove(id, user.id);
  }
}
