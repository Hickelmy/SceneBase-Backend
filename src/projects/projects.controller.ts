import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { JwtAuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller('projects')
@UseGuards(JwtAuthGuard)
export class ProjectsController {
  constructor(private readonly projectsService: ProjectsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles('DIRECTOR', 'ADMIN')
  async create(@Body() dto: CreateProjectDto, @CurrentUser() user: any) {
    return {
      data: await this.projectsService.create(dto, user.id),
    };
  }

  @Get()
  async findAll(
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('status') status?: string,
    @Query('directorId') directorId?: string,
    @Query('mine') mine?: string,
    @Query('public') isPublic?: string,
    @CurrentUser() user?: any,
  ) {
    return {
      data: await this.projectsService.findAll(
        user.id,
        user.role,
        page ? parseInt(page) : 1,
        limit ? parseInt(limit) : 20,
        status,
        directorId,
        mine === 'true',
        isPublic === 'true',
      ),
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string, @CurrentUser() user: any) {
    return {
      data: await this.projectsService.findOne(id, user.id, user.role),
    };
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() dto: UpdateProjectDto,
    @CurrentUser() user: any,
  ) {
    return {
      data: await this.projectsService.update(id, dto, user.id, user.role),
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string, @CurrentUser() user: any) {
    return await this.projectsService.remove(id, user.id, user.role);
  }
}
