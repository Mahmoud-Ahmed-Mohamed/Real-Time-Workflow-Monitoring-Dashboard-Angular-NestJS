import { TestBed } from '@angular/core/testing';
import { DashboardStore } from './dashboard.store';
import { OverviewStats, WorkflowEvent } from '../services/stats';

describe('DashboardStore', () => {
  let store: DashboardStore;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [DashboardStore]
    });
    store = TestBed.inject(DashboardStore);
  });

  it('should be created', () => {
    expect(store).toBeTruthy();
  });

  describe('setOverview', () => {
    it('should update overview stats', () => {
      const mockStats: OverviewStats = {
        totalWorkflowsToday: 100,
        averageCycleTime: 90,
        slaCompliance: 95,
        activeAnomaliesCount: 2
      };

      store.setOverview(mockStats);

      expect(store.overview()).toEqual(mockStats);
    });
  });

  describe('addEvent', () => {
    it('should add new event to events array', () => {
      const mockEvent: WorkflowEvent = {
        id: 'evt-1',
        timestamp: new Date(),
        type: 'completed',
        workflowId: 'wf-1',
        description: 'Test event'
      };

      store.addEvent(mockEvent);

      expect(store.events()).toContain(mockEvent);
    });

    it('should not add event when paused', () => {
      store.togglePause(); // Pause updates
      
      const mockEvent: WorkflowEvent = {
        id: 'evt-2',
        timestamp: new Date(),
        type: 'completed',
        workflowId: 'wf-2',
        description: 'Test event 2'
      };

      const initialLength = store.events().length;
      store.addEvent(mockEvent);

      expect(store.events().length).toBe(initialLength);
    });
  });

  describe('toggleFilter', () => {
    it('should add filter if not present', () => {
      store.toggleFilter('completed');
      expect(store.selectedFilters()).toContain('completed');
    });

    it('should remove filter if already present', () => {
      store.toggleFilter('completed');
      store.toggleFilter('completed');
      expect(store.selectedFilters()).not.toContain('completed');
    });
  });

  describe('filteredEvents', () => {
    it('should return all events when no filters selected', () => {
      const mockEvents: WorkflowEvent[] = [
        {
          id: 'evt-1',
          timestamp: new Date(),
          type: 'completed',
          workflowId: 'wf-1',
          description: 'Test 1'
        },
        {
          id: 'evt-2',
          timestamp: new Date(),
          type: 'pending',
          workflowId: 'wf-2',
          description: 'Test 2'
        }
      ];

      store.setEvents(mockEvents);

      expect(store.filteredEvents().length).toBe(2);
    });

    it('should return filtered events when filters selected', () => {
      const mockEvents: WorkflowEvent[] = [
        {
          id: 'evt-1',
          timestamp: new Date(),
          type: 'completed',
          workflowId: 'wf-1',
          description: 'Test 1'
        },
        {
          id: 'evt-2',
          timestamp: new Date(),
          type: 'pending',
          workflowId: 'wf-2',
          description: 'Test 2'
        }
      ];

      store.setEvents(mockEvents);
      store.toggleFilter('completed');

      const filtered = store.filteredEvents();
      expect(filtered.length).toBe(1);
      expect(filtered[0].type).toBe('completed');
    });
  });
});