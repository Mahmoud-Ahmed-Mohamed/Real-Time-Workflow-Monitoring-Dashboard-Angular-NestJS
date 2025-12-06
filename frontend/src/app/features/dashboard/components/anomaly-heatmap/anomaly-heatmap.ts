import { Component, Input, OnChanges, AfterViewInit, ElementRef, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import * as echarts from 'echarts';
import { Anomaly } from '../../../../core/services/stats';

@Component({
  selector: 'app-anomaly-heatmap',
  imports: [CommonModule],
  templateUrl: './anomaly-heatmap.html',
  styleUrl: './anomaly-heatmap.scss',
})
export class AnomalyHeatmap implements OnChanges, AfterViewInit {
  @Input() anomalies: Anomaly[] = [];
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
    const hours = Array.from({ length: 24 }, (_, i) => `${i}:00`);
    const severities = ['low', 'medium', 'high', 'critical'];

    // Create heatmap data
    const data: [number, number, number][] = [];

    this.anomalies.forEach(anomaly => {
      const hour = new Date(anomaly.timestamp).getHours();
      const severityIndex = severities.indexOf(anomaly.severity);

      if (severityIndex !== -1) {
        const existing = data.find(d => d[0] === hour && d[1] === severityIndex);
        if (existing) {
          existing[2]++;
        } else {
          data.push([hour, severityIndex, 1]);
        }
      }
    });

    const option = {
      tooltip: {
        position: 'top',
        formatter: (params: any) => {
          return `${hours[params.data[0]]}<br/>${severities[params.data[1]]}: ${params.data[2]} anomalies`;
        }
      },
      grid: {
        height: '70%',
        top: '10%'
      },
      xAxis: {
        type: 'category',
        data: hours,
        splitArea: { show: true }
      },
      yAxis: {
        type: 'category',
        data: severities,
        splitArea: { show: true }
      },
      visualMap: {
        min: 0,
        max: 10,
        calculable: true,
        orient: 'horizontal',
        left: 'center',
        bottom: '0%',
        inRange: {
          color: ['#e8f5e9', '#ffeb3b', '#ff9800', '#f44336']
        }
      },
      series: [{
        type: 'heatmap',
        data: data,
        label: {
          show: true
        },
        emphasis: {
          itemStyle: {
            shadowBlur: 10,
            shadowColor: 'rgba(0, 0, 0, 0.5)'
          }
        }
      }]
    };

    this.chart.setOption(option);
  }
}