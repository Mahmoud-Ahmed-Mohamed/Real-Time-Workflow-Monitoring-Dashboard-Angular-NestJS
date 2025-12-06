import { Component, Input, Output, EventEmitter, OnChanges, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import * as echarts from 'echarts';
import { WorkflowEvent } from '../../../../core/services/stats';

@Component({
  selector: 'app-volume-chart',
  imports: [CommonModule, MatButtonToggleModule],
  templateUrl: './volume-chart.html',
  styleUrl: './volume-chart.scss',
})
export class VolumeChart implements OnChanges, AfterViewInit {
  @Input() events: WorkflowEvent[] = [];
  @Input() timeRange: '6h' | '12h' | '24h' = '24h';
  @Output() timeRangeChange = new EventEmitter<'6h' | '12h' | '24h'>();
  @ViewChild('chartContainer') chartContainer!: ElementRef;

  private chart: any;

  ngAfterViewInit() {
    this.initChart();
    this.updateChart();
  }

  ngOnChanges() {
    if (this.chart) {
      this.updateChart();
    }
  }

  private initChart() {
    this.chart = echarts.init(this.chartContainer.nativeElement);
  }

  private updateChart() {
    const hours = this.getHoursFromRange();
    const now = new Date();
    const timeLimit = new Date(now.getTime() - hours * 60 * 60 * 1000);

    const filteredEvents = this.events.filter(e => new Date(e.timestamp) > timeLimit);

    // Group by hour
    const hourlyData = new Map<number, number>();
    filteredEvents.forEach(event => {
      const hour = new Date(event.timestamp).getHours();
      hourlyData.set(hour, (hourlyData.get(hour) || 0) + 1);
    });

    const categories = Array.from({ length: 24 }, (_, i) => `${i}:00`);
    const data = Array.from({ length: 24 }, (_, i) => hourlyData.get(i) || 0);

    const option = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      xAxis: {
        type: 'category',
        data: categories,
        axisLabel: { rotate: 45 }
      },
      yAxis: {
        type: 'value',
        name: 'Events'
      },
      series: [{
        type: 'bar',
        data: data,
        itemStyle: {
          color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
            { offset: 0, color: '#667eea' },
            { offset: 1, color: '#764ba2' }
          ])
        },
        animationDuration: 1000,
        animationEasing: 'cubicOut'
      }]
    };

    this.chart.setOption(option);
  }

  private getHoursFromRange(): number {
    const map = { '6h': 6, '12h': 12, '24h': 24 };
    return map[this.timeRange];
  }

  onTimeRangeChange(range: '6h' | '12h' | '24h') {
    this.timeRangeChange.emit(range);
  }
}