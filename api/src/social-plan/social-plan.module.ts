import { Module } from '@nestjs/common';
import { SocialPlanController } from './social-plan.controller';
import { SocialPlanService } from './social-plan.service';

@Module({
  controllers: [SocialPlanController],
  providers: [SocialPlanService],
})
export class SocialPlanModule {}
