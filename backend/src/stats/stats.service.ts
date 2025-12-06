import { Injectable } from '@nestjs/common';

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
    type: 'delay' | 'error' | 'sla_breach' | 'timeout';
    severity: 'low' | 'medium' | 'high' | 'critical';
    timestamp: Date;
    workflowId: string;
    description: string;
}

export interface OverviewStats {
    totalWorkflowsToday: number;
    averageCycleTime: number;
    slaCompliance: number;
    activeAnomaliesCount: number;
}

@Injectable()
export class StatsService {
    private events: WorkflowEvent[] = [];
    private anomalies: Anomaly[] = [];
    private workflowCount = 0;

    constructor() {
        this.initializeMockData();
        this.startEventSimulation();
    }

    private initializeMockData() {
        const now = new Date();
        // Generate events for the last 24 hours
        for (let i = 0; i < 100; i++) {
            const timestamp = new Date(
                now.getTime() - Math.random() * 24 * 60 * 60 * 1000,
            );
            const eventTypes: WorkflowEvent['type'][] = [
                'completed',
                'pending',
                'anomaly',
                'sla_breach',
                'delayed',
            ];
            const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];

            this.events.push({
                id: `evt-${i}`,
                timestamp,
                type,
                severity: type === 'anomaly' ? this.randomSeverity() : undefined,
                workflowId: `wf-${Math.floor(Math.random() * 50)}`,
                description: this.generateDescription(type),
            });

            if (type === 'anomaly' || type === 'sla_breach') {
                this.anomalies.push({
                    id: `anom-${this.anomalies.length}`,
                    type: type === 'sla_breach' ? 'sla_breach' : 'error',
                    severity: this.randomSeverity(),
                    timestamp,
                    workflowId: `wf-${Math.floor(Math.random() * 50)}`,
                    description: this.generateDescription(type),
                });
            }
        }
        this.workflowCount = 50;
    }

    private randomSeverity(): 'low' | 'medium' | 'high' | 'critical' {
        const severities = ['low', 'medium', 'high', 'critical'];
        return severities[Math.floor(Math.random() * severities.length)] as any;
    }

    private generateDescription(type: string): string {
        const descriptions = {
            completed: 'Workflow completed successfully',
            pending: 'Workflow in progress',
            anomaly: 'Unexpected behavior detected',
            sla_breach: 'SLA threshold exceeded',
            delayed: 'Workflow execution delayed',
        };
        return descriptions[type] || 'Unknown event';
    }

    private startEventSimulation() {
        setInterval(() => {
            const shouldError = Math.random() < 0.05; // 5% error rate
            if (shouldError) {
                return; // Simulate backend error
            }

            const newEvent = this.generateRandomEvent();
            this.events.push(newEvent);

            // Keep only last 24 hours
            const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
            this.events = this.events.filter((e) => e.timestamp > oneDayAgo);

            if (newEvent.type === 'anomaly' || newEvent.type === 'sla_breach') {
                this.anomalies.push({
                    id: `anom-${Date.now()}`,
                    type: newEvent.type === 'sla_breach' ? 'sla_breach' : 'error',
                    severity: newEvent.severity || 'medium',
                    timestamp: newEvent.timestamp,
                    workflowId: newEvent.workflowId,
                    description: newEvent.description,
                });
                this.anomalies = this.anomalies.filter((a) => a.timestamp > oneDayAgo);
            }
        }, 12000); // Every 12 seconds
    }

    private generateRandomEvent(): WorkflowEvent {
        const eventTypes: WorkflowEvent['type'][] = [
            'completed',
            'pending',
            'anomaly',
            'sla_breach',
            'delayed',
        ];
        const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];

        return {
            id: `evt-${Date.now()}-${Math.random()}`,
            timestamp: new Date(),
            type,
            severity: type === 'anomaly' ? this.randomSeverity() : undefined,
            workflowId: `wf-${Math.floor(Math.random() * 50)}`,
            description: this.generateDescription(type),
        };
    }

    getOverviewStats(): OverviewStats {
        const now = new Date();
        const todayStart = new Date(
            now.getFullYear(),
            now.getMonth(),
            now.getDate(),
        );
        const todayEvents = this.events.filter((e) => e.timestamp >= todayStart);

        const completedEvents = todayEvents.filter((e) => e.type === 'completed');
        const avgCycleTime =
            completedEvents.length > 0
                ? Math.floor(Math.random() * 120 + 60) // Mock: 60-180 minutes
                : 0;

        const slaCompliance =
            todayEvents.length > 0
                ? ((todayEvents.length -
                    todayEvents.filter((e) => e.type === 'sla_breach').length) /
                    todayEvents.length) *
                100
                : 100;

        return {
            totalWorkflowsToday: todayEvents.length,
            averageCycleTime: avgCycleTime,
            slaCompliance: Math.round(slaCompliance * 100) / 100,
            activeAnomaliesCount: this.anomalies.filter(
                (a) => new Date().getTime() - a.timestamp.getTime() < 60 * 60 * 1000,
            ).length,
        };
    }

    getTimeline(): WorkflowEvent[] {
        return this.events
            .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
            .slice(0, 100);
    }

    getAnomalies(): Anomaly[] {
        return this.anomalies.sort(
            (a, b) => b.timestamp.getTime() - a.timestamp.getTime(),
        );
    }

    getLatestEvent(): WorkflowEvent | null {
        return this.events.length > 0 ? this.events[this.events.length - 1] : null;
    }
}
