import { Component, Input, Output, EventEmitter, OnChanges, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatChipListbox, MatChipOption, MatChipsModule } from '@angular/material/chips';
import * as echarts from 'echarts';
import { WorkflowEvent } from '../../../../core/services/stats';

@Component({
  selector: 'app-event-timeline',
  imports: [CommonModule, MatChipsModule],
  templateUrl: './event-timeline.html',
  styleUrl: './event-timeline.scss',
})
export class EventTimeline implements OnChanges, AfterViewInit {
  @Input() events: WorkflowEvent[] = [];
  @Input() filters: string[] = [];
  @Output() filterToggle = new EventEmitter<string>();
  @ViewChild('chartContainer') chartContainer!: ElementRef;

  private chart: any;

  filterOptions = [
    { label: 'Completed', value: 'completed', color: '#4caf50' },
    { label: 'Pending', value: 'pending', color: '#ff9800' },
    { label: 'Anomaly', value: 'anomaly', color: '#f44336' },
    { label: 'SLA Breach', value: 'sla_breach', color: '#e91e63' },
    { label: 'Delayed', value: 'delayed', color: '#9c27b0' },
  ];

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
    const data = this.events.slice(0, 50).map(event => ({
      name: event.type,
      value: [
        event.timestamp,
        event.type,
        event.description
      ],
      itemStyle: {
        color: this.getEventColor(event.type)
      }
    }));

    const option = {
      tooltip: {
        trigger: 'item',
        formatter: (params: any) => {
          const date = new Date(params.value[0]);
          return `${params.value[1]}<br/>${date.toLocaleTimeString()}<br/>${params.value[2]}`;
        }
      },
      xAxis: {
        type: 'time',
        splitLine: { show: false }
      },
      yAxis: {
        type: 'category',
        data: ['completed', 'pending', 'anomaly', 'sla_breach', 'delayed']
      },
      series: [{
        type: 'scatter',
        symbolSize: 20,
        data: data,
        animationDuration: 1000,
        animationEasing: 'elasticOut'
      }]
    };

    this.chart.setOption(option);
  }

  private getEventColor(type: string): string {
    const colorMap: Record<string, string> = {
      completed: '#4caf50',
      pending: '#ff9800',
      anomaly: '#f44336',
      sla_breach: '#e91e63',
      delayed: '#9c27b0'
    };
    return colorMap[type] || '#999';
  }

  toggleFilter(filter: string) {
    this.filterToggle.emit(filter);
  }
}