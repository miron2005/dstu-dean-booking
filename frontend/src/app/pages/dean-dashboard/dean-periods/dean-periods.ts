import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

import { PeriodScope, ReceptionPeriod } from '../../../core/api';
import {
  PERIOD_PHASE_LABELS,
  getPeriodPhase,
} from '../../../core/period-phase';

@Component({
  selector: 'app-dean-periods',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dean-periods.html',
  styleUrls: [
    '../dean-sections.css',
    '../dean-cards.css',
    '../dean-responsive.css',
  ],
})
export class DeanPeriods {
  @Input() periods: ReceptionPeriod[] = [];
  @Input() selectedPeriod: ReceptionPeriod | null = null;
  @Input() scope: PeriodScope = 'upcoming';
  @Input() loading = false;

  @Output() selectPeriod = new EventEmitter<ReceptionPeriod>();
  @Output() scopeChange = new EventEmitter<PeriodScope>();

  get isUpcoming(): boolean {
    return this.scope === 'upcoming';
  }

  getPeriodStatusLabel(period: ReceptionPeriod): string {
    return PERIOD_PHASE_LABELS[getPeriodPhase(period)];
  }

  getPeriodPhaseClass(period: ReceptionPeriod): string {
    return `is-${getPeriodPhase(period)}`;
  }

  trackByPeriodId(index: number, period: ReceptionPeriod): number {
    return period.id;
  }
}
