import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ScenesService } from './scenes.service';
import { CreateSceneDto } from './dto/create-scene.dto';
import { UpdateSceneDto } from './dto/update-scene.dto';
import { JwtAuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('projects/:projectId/scenes')
@UseGuards(JwtAuthGuard)
export class ScenesController {
  constructor(private readonly scenesService: ScenesService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('DIRECTOR', 'ADMIN')
  async create(
    @Param('projectId') projectId: string,
    @Body() dto: CreateSceneDto,
    @CurrentUser() user: any,
  ) {
    return {
      data: await this.scenesService.create(projectId, dto, user.id, user.role),
    };
  }

  @Get()
  async findAll(@Param('projectId') projectId: string) {
    return {
      data: await this.scenesService.findAll(projectId),
    };
  }
}

@Controller('scenes')
@UseGuards(JwtAuthGuard)
export class ScenesDetailController {
  constructor(private readonly scenesService: ScenesService) {}

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return {
      data: await this.scenesService.findOne(id),
    };
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('DIRECTOR', 'ADMIN')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateSceneDto,
    @CurrentUser() user: any,
  ) {
    return {
      data: await this.scenesService.update(id, dto, user.id, user.role),
    };
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('DIRECTOR', 'ADMIN')
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return await this.scenesService.remove(id, user.id, user.role);
  }
}
