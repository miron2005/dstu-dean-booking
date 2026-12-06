import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { ApiService, PeriodScope, ReceptionPeriod } from '../../../core/api';
import { errorText } from '../../../core/http-error';
import {
  PERIOD_PHASE_LABELS,
  PeriodPhase,
  getPeriodPhase,
} from '../../../core/period-phase';

const PHASE_CLASSES: Record<PeriodPhase, string> = {
  upcoming: 'upcoming',
  ongoing: 'active',
  finished: 'closed',
  cancelled: 'cancelled',
};

@Component({
  selector: 'app-secretary-periods',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './secretary-periods.html',
  styleUrls: ['../secretary-sections.css', '../secretary-responsive.css'],
})
export class SecretaryPeriods {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  @Input() periods: ReceptionPeriod[] = [];
  @Input() scope: PeriodScope = 'upcoming';
  @Input() loading = false;
  @Input() loadError = '';

  @Output() scopeChange = new EventEmitter<PeriodScope>();
  @Output() refresh = new EventEmitter<void>();
  @Output() edit = new EventEmitter<ReceptionPeriod>();
  @Output() changed = new EventEmitter<void>();

  errorMessage = '';
  successMessage = '';

  get isUpcoming(): boolean {
    return this.scope === 'upcoming';
  }

  getPeriodStatusLabel(period: ReceptionPeriod): string {
    return PERIOD_PHASE_LABELS[getPeriodPhase(period)];
  }

  getPeriodStatusClass(period: ReceptionPeriod): string {
    return PHASE_CLASSES[getPeriodPhase(period)];
  }

  cancelPeriod(period: ReceptionPeriod): void {
    const confirmed = window.confirm(
      'Вы действительно хотите отменить этот период приёма? Записи студентов будут отменены.',
    );

    if (!confirmed) {
      return;
    }

    this.errorMessage = '';
    this.successMessage = '';

    this.api.cancelPeriod(period.id).subscribe({
      next: () => {
        this.successMessage = 'Период приёма отменён';
        this.changed.emit();
        this.cdr.detectChanges();
      },
      error: error => {
        this.errorMessage = errorText(error, 'Не удалось отменить период');
        this.cdr.detectChanges();
      },
    });
  }
}
