import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { Stats } from '../../core/services/stats';
import { Websocket } from '../../core/services/websocket';
import { DashboardStore } from '../../core/store/dashboard.store';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { HealthCards } from "./components/health-cards/health-cards";
import { EventTimeline } from "./components/event-timeline/event-timeline";
import { VolumeChart } from "./components/volume-chart/volume-chart";
import { AnomalyHeatmap } from "./components/anomaly-heatmap/anomaly-heatmap";

@Component({
  selector: 'app-dashboard',
  imports: [
    CommonModule,
    MatButtonModule,
    MatIconModule,
    MatTooltipModule,
    MatSnackBarModule,
    HealthCards,
    EventTimeline,
    VolumeChart,
    AnomalyHeatmap
],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss',
})
export class Dashboard implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  isDarkMode = false;

  constructor(
    public store: DashboardStore,
    private statsService: Stats,
    private wsService: Websocket,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.loadInitialData();
    this.setupWebSocket();
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
    this.wsService.disconnect();
  }

  private loadInitialData() {
    this.statsService.getOverview()
      .pipe(takeUntil(this.destroy$))
      .subscribe(overview => this.store.setOverview(overview));

    this.statsService.getTimeline()
      .pipe(takeUntil(this.destroy$))
      .subscribe(events => this.store.setEvents(events));

    this.statsService.getAnomalies()
      .pipe(takeUntil(this.destroy$))
      .subscribe(anomalies => this.store.setAnomalies(anomalies));
  }

  private setupWebSocket() {
    this.wsService.listen('newEvent')
      .pipe(takeUntil(this.destroy$))
      .subscribe(event => {
        this.store.addEvent(event);
        
        if (event.type === 'anomaly' || event.type === 'sla_breach') {
          this.showNotification(event);
        }
      });

    this.wsService.listen('overview')
      .pipe(takeUntil(this.destroy$))
      .subscribe(overview => this.store.setOverview(overview));
  }

  private showNotification(event: any) {
    const message = `${event.type.toUpperCase()}: ${event.description}`;
    this.snackBar.open(message, 'Dismiss', {
      duration: 5000,
      horizontalPosition: 'right',
      verticalPosition: 'top',
      panelClass: event.severity === 'critical' ? 'error-snackbar' : 'warning-snackbar'
    });
  }

  toggleDarkMode() {
    this.isDarkMode = !this.isDarkMode;
  }

  togglePause() {
    this.store.togglePause();
  }

  refresh() {
    this.store.refresh();
    this.loadInitialData();
  }

  onFilterToggle(filter: string) {
    this.store.toggleFilter(filter);
  }

  onTimeRangeChange(range: '6h' | '12h' | '24h') {
    this.store.setTimeRange(range);
  }
}