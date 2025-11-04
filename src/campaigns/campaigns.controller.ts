import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { CampaignsService } from './campaigns.service';
import { CreateCampaignDto } from './dto/create-campaign.dto';
import { UpdateCampaignDto } from './dto/update-campaign.dto';
import { JwtAuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('email-campaigns')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class CampaignsController {
  constructor(private readonly campaignsService: CampaignsService) {}

  @Get()
  async findAll() {
    return {
      data: await this.campaignsService.findAll(),
    };
  }

  @Post()
  async create(@Body() dto: CreateCampaignDto) {
    return {
      data: await this.campaignsService.create(dto),
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return {
      data: await this.campaignsService.findOne(id),
    };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateCampaignDto) {
    return {
      data: await this.campaignsService.update(id, dto),
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.campaignsService.remove(id);
  }

  @Post(':id/send')
  @HttpCode(HttpStatus.OK)
  async send(@Param('id') id: string) {
    return {
      data: await this.campaignsService.send(id),
    };
  }
}
