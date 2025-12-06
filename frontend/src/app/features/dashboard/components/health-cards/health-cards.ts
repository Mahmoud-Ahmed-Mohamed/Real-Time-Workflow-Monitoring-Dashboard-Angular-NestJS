import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { OverviewStats } from '../../../../core/services/stats';

@Component({
  selector: 'app-health-cards',
  imports: [CommonModule, MatCardModule, MatIconModule],
  templateUrl: './health-cards.html',
  styleUrl: './health-cards.scss',
})
export class HealthCards {
  @Input() stats: OverviewStats | null = null;
}
