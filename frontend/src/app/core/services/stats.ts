import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface OverviewStats {
  totalWorkflowsToday: number;
  averageCycleTime: number;
  slaCompliance: number;
  activeAnomaliesCount: number;
}

export interface WorkflowEvent {
  id: string;
  timestamp: Date;
  type: 'completed' | 'pending' | 'anomaly' | 'sla_breach' | 'delayed';
  severity?: 'low' | 'medium' | 'high' | 'critical';
  workflowId: string;
  description: string;
}

export interface Anomaly {
  id: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  timestamp: Date;
  workflowId: string;
  description: string;
}

@Injectable({
  providedIn: 'root',
})
export class Stats {
  private apiUrl = 'http://localhost:3000/stats';

  constructor(private http: HttpClient) { }

  getOverview(): Observable<any> {
    return this.http.get(`${this.apiUrl}/overview`);
  }

  getTimeline(): Observable<any> {
    return this.http.get(`${this.apiUrl}/timeline`);
  }

  getAnomalies(): Observable<any> {
    return this.http.get(`${this.apiUrl}/anomalies`);
  }
}
