import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { AssignTaskDto } from './dto/assign-task.dto';
import { SubmitTaskDto } from './dto/submit-task.dto';
import { JwtAuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('scenes/:sceneId/tasks')
@UseGuards(JwtAuthGuard)
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('DIRECTOR', 'ADMIN')
  async create(
    @Param('sceneId') sceneId: string,
    @Body() dto: CreateTaskDto,
    @CurrentUser() user: any,
  ) {
    return {
      data: await this.tasksService.create(sceneId, dto, user.id, user.role),
    };
  }

  @Get()
  async findAll(@Param('sceneId') sceneId: string) {
    return {
      data: await this.tasksService.findAll(sceneId),
    };
  }
}

@Controller('tasks')
@UseGuards(JwtAuthGuard)
export class TasksDetailController {
  constructor(private readonly tasksService: TasksService) {}

  @Get()
  async findAll(
    @Query('assignedTo') assignedTo?: string,
    @CurrentUser() user?: any,
  ) {
    const assignedToId = assignedTo === 'me' ? user.id : assignedTo;
    return {
      data: await this.tasksService.findAll(undefined, assignedToId),
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return {
      data: await this.tasksService.findOne(id),
    };
  }

  @Patch(':id')
  @UseGuards(RolesGuard)
  @Roles('DIRECTOR', 'ADMIN')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateTaskDto,
    @CurrentUser() user: any,
  ) {
    return {
      data: await this.tasksService.update(id, dto, user.id, user.role),
    };
  }

  @Post(':id/assign')
  @UseGuards(RolesGuard)
  @Roles('DIRECTOR', 'ADMIN')
  async assign(@Param('id') id: string, @Body() dto: AssignTaskDto, @CurrentUser() user: any) {
    return {
      data: await this.tasksService.assign(id, dto, user.id, user.role),
    };
  }

  @Post(':id/start')
  async start(@Param('id') id: string, @CurrentUser() user: any) {
    return {
      data: await this.tasksService.start(id, user.id),
    };
  }

  @Post(':id/submit')
  async submit(@Param('id') id: string, @Body() dto: SubmitTaskDto, @CurrentUser() user: any) {
    return {
      data: await this.tasksService.submit(id, dto, user.id),
    };
  }

  @Post(':id/approve')
  @UseGuards(RolesGuard)
  @Roles('DIRECTOR', 'ADMIN')
  async approve(@Param('id') id: string, @CurrentUser() user: any) {
    return {
      data: await this.tasksService.approve(id, user.id, user.role),
    };
  }

  @Post(':id/reject')
  @UseGuards(RolesGuard)
  @Roles('DIRECTOR', 'ADMIN')
  async reject(@Param('id') id: string, @Body() body: { reason: string }, @CurrentUser() user: any) {
    return {
      data: await this.tasksService.reject(id, body.reason, user.id, user.role),
    };
  }
}
