import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { Dashboard } from './dashboard';
import { DashboardStore } from '../../core/store/dashboard.store';
import { Stats } from '../../core/services/stats';
import { Websocket } from '../../core/services/websocket';

describe('Dashboard', () => {
  let component: Dashboard;
  let fixture: ComponentFixture<Dashboard>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Dashboard],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        DashboardStore,
        Stats,
        {
          provide: Websocket,
          useValue: {
            listen: vi.fn().mockReturnValue({ pipe: () => ({ subscribe: () => {} }) }),
            disconnect: vi.fn()
          }
        }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Dashboard);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should have dark mode toggle', () => {
    expect(component.isDarkMode).toBeDefined();
    
    const initialMode = component.isDarkMode;
    component.toggleDarkMode();
    expect(component.isDarkMode).toBe(!initialMode);
  });

  it('should toggle pause state', () => {
    const store = TestBed.inject(DashboardStore);
    const initialPaused = store.isPaused();
    
    component.togglePause();
    
    expect(store.isPaused()).toBe(!initialPaused);
  });

  it('should handle filter toggle', () => {
    const store = TestBed.inject(DashboardStore);
    const filter = 'completed';
    
    component.onFilterToggle(filter);
    
    expect(store.selectedFilters()).toContain(filter);
  });
});
