import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AnomalyHeatmap } from './anomaly-heatmap';

describe('AnomalyHeatmap', () => {
  let component: AnomalyHeatmap;
  let fixture: ComponentFixture<AnomalyHeatmap>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AnomalyHeatmap]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AnomalyHeatmap);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
