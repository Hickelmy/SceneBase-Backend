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
import { EmailTemplatesService } from './email-templates.service';
import { CreateEmailTemplateDto } from './dto/create-email-template.dto';
import { UpdateEmailTemplateDto } from './dto/update-email-template.dto';
import { JwtAuthGuard } from '../auth/guards/auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller('email-templates')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class EmailTemplatesController {
  constructor(private readonly emailTemplatesService: EmailTemplatesService) {}

  @Get()
  async findAll() {
    return {
      data: await this.emailTemplatesService.findAll(),
    };
  }

  @Post()
  async create(@Body() dto: CreateEmailTemplateDto) {
    return {
      data: await this.emailTemplatesService.create(dto),
    };
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return {
      data: await this.emailTemplatesService.findOne(id),
    };
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() dto: UpdateEmailTemplateDto) {
    return {
      data: await this.emailTemplatesService.update(id, dto),
    };
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return await this.emailTemplatesService.remove(id);
  }
}
