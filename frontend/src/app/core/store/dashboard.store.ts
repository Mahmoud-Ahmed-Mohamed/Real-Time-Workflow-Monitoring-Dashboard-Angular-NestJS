import { Injectable, signal, computed } from '@angular/core';
import { WorkflowEvent, OverviewStats, Anomaly } from '../services/stats';

export interface DashboardState {
  overview: OverviewStats | null;
  events: WorkflowEvent[];
  anomalies: Anomaly[];
  selectedFilters: string[];
  timeRange: '6h' | '12h' | '24h';
  isPaused: boolean;
  loading: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class DashboardStore {
  // State signals
  private state = signal<DashboardState>({
    overview: null,
    events: [],
    anomalies: [],
    selectedFilters: [],
    timeRange: '24h',
    isPaused: false,
    loading: true,
  });

  // Computed selectors
  overview = computed(() => this.state().overview);
  events = computed(() => this.state().events);
  anomalies = computed(() => this.state().anomalies);
  selectedFilters = computed(() => this.state().selectedFilters);
  timeRange = computed(() => this.state().timeRange);
  isPaused = computed(() => this.state().isPaused);
  loading = computed(() => this.state().loading);

  filteredEvents = computed(() => {
    const filters = this.selectedFilters();
    const events = this.events();
    
    if (filters.length === 0) return events;
    
    return events.filter(event => filters.includes(event.type));
  });

  // Actions
  setOverview(overview: OverviewStats) {
    this.state.update(state => ({ ...state, overview }));
  }

  setEvents(events: WorkflowEvent[]) {
    this.state.update(state => ({ ...state, events, loading: false }));
  }

  addEvent(event: WorkflowEvent) {
    if (this.isPaused()) return;
    
    this.state.update(state => ({
      ...state,
      events: [event, ...state.events].slice(0, 100)
    }));
  }

  setAnomalies(anomalies: Anomaly[]) {
    this.state.update(state => ({ ...state, anomalies }));
  }

  toggleFilter(filter: string) {
    this.state.update(state => {
      const filters = state.selectedFilters.includes(filter)
        ? state.selectedFilters.filter(f => f !== filter)
        : [...state.selectedFilters, filter];
      
      return { ...state, selectedFilters: filters };
    });
  }

  setTimeRange(range: '6h' | '12h' | '24h') {
    this.state.update(state => ({ ...state, timeRange: range }));
  }

  togglePause() {
    this.state.update(state => ({ ...state, isPaused: !state.isPaused }));
  }

  refresh() {
    this.state.update(state => ({ ...state, loading: true }));
  }
}