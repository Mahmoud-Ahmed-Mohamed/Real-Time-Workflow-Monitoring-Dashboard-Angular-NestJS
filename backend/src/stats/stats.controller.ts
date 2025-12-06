import { Controller, Get } from '@nestjs/common';
import { StatsService } from './stats.service';

@Controller('stats')
export class StatsController {
    constructor(private readonly statsService: StatsService) { }

    @Get('overview')
    getOverview() {
        return this.statsService.getOverviewStats();
    }

    @Get('timeline')
    getTimeline() {
        return this.statsService.getTimeline();
    }

    @Get('anomalies')
    getAnomalies() {
        return this.statsService.getAnomalies();
    }
}
