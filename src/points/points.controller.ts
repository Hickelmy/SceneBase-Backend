import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { PointsService } from './points.service';
import { JwtAuthGuard } from '../auth/guards/auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Controller()
@UseGuards(JwtAuthGuard)
export class PointsController {
  constructor(private readonly pointsService: PointsService) {}

  @Get('users/me/points')
  async getUserPoints(@CurrentUser() user: any) {
    return {
      data: await this.pointsService.getUserPoints(user.id),
    };
  }

  @Get('leaderboard')
  async getLeaderboard(@Query('limit') limit?: string) {
    return {
      data: await this.pointsService.getLeaderboard(limit ? parseInt(limit) : 100),
    };
  }
}
