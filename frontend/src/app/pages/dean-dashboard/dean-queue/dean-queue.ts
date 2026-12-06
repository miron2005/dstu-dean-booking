import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable } from 'rxjs';

import { ApiService, QueueItem, ReceptionPeriod } from '../../../core/api';
import { errorText } from '../../../core/http-error';
import { getPeriodPhase } from '../../../core/period-phase';
import { DeanResult } from '../dean-result/dean-result';

const STATUS_LABELS: Record<string, string> = {
  active: 'Ожидает',
  called: 'Вызван',
  accepted: 'Принят',
  no_show: 'Не явился',
  cancelled: 'Отменён',
};

@Component({
  selector: 'app-dean-queue',
  standalone: true,
  imports: [CommonModule, DeanResult],
  templateUrl: './dean-queue.html',
  styleUrls: [
    '../dean-sections.css',
    '../dean-cards.css',
    '../dean-responsive.css',
  ],
})
export class DeanQueue implements OnChanges {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  @Input() period: ReceptionPeriod | null = null;
  @Input() queue: QueueItem[] = [];
  @Input() loading = false;
  @Input() canCancel = false;

  @Output() queueChanged = new EventEmitter<void>();
  @Output() periodCancelled = new EventEmitter<void>();

  selectedAppointment: QueueItem | null = null;
  actionLoading = false;
  errorMessage = '';
  successMessage = '';

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['period']) {
      this.selectedAppointment = null;
    }
  }

  get canCall(): boolean {
    return !!this.period && getPeriodPhase(this.period) === 'ongoing';
  }

  get callHint(): string {
    if (!this.period || this.canCall) {
      return '';
    }

    const phase = getPeriodPhase(this.period);

    if (phase === 'upcoming') {
      return 'Вызывать студентов можно, когда начнётся приём.';
    }

    return phase === 'cancelled' ? 'Приём отменён.' : 'Приём уже закончился.';
  }

  get activeCount(): number {
    return this.queue.filter(item => item.status === 'active').length;
  }

  getStatusLabel(status: string): string {
    return STATUS_LABELS[status] ?? status;
  }

  trackByQueueId(index: number, appointment: QueueItem): number {
    return appointment.id;
  }

  callNext(): void {
    if (this.period) {
      this.callWith(this.api.callNext(this.period.id), 'Не удалось вызвать следующего студента.');
    }
  }

  callStudent(appointment: QueueItem): void {
    this.callWith(this.api.callAppointment(appointment.id), 'Не удалось вызвать студента.');
  }

  private callWith(request: Observable<QueueItem>, fallback: string): void {
    if (this.actionLoading) {
      return;
    }

    this.startAction();

    request.subscribe({
      next: called => {
        this.actionLoading = false;
        this.successMessage = `Вызван студент: ${called.student_name}`;
        this.queueChanged.emit();
        this.cdr.detectChanges();
      },
      error: error => {
        this.actionLoading = false;
        this.errorMessage = errorText(error, fallback);
        this.queueChanged.emit();
        this.cdr.detectChanges();
      },
    });
  }

  cancelReception(): void {
    const period = this.period;

    if (!period || this.actionLoading) {
      return;
    }

    const waiting = this.queue.filter(
      item => item.status === 'active' || item.status === 'called',
    ).length;

    const confirmed = window.confirm(
      'Отменить весь приём? Записи всех студентов будут отменены, ' +
      `студентам (${waiting}) сразу придёт уведомление. Действие необратимо.`,
    );

    if (!confirmed) {
      return;
    }

    this.startAction();

    this.api.cancelPeriod(period.id).subscribe({
      next: () => {
        this.actionLoading = false;
        this.selectedAppointment = null;
        this.successMessage =
          `Приём отменён. Записей отменено: ${waiting}, студенты уведомлены.`;
        this.periodCancelled.emit();
        this.cdr.detectChanges();
      },
      error: error => {
        this.actionLoading = false;
        this.errorMessage = errorText(error, 'Не удалось отменить приём.');
        this.cdr.detectChanges();
      },
    });
  }

  chooseAppointment(appointment: QueueItem): void {
    this.selectedAppointment = appointment;
    this.errorMessage = '';
    this.successMessage = '';
  }

  onResultSaved(message: string): void {
    this.selectedAppointment = null;
    this.successMessage = message;
    this.queueChanged.emit();
  }

  private startAction(): void {
    this.actionLoading = true;
    this.errorMessage = '';
    this.successMessage = '';
  }
}
