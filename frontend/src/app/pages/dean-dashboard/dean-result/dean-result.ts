import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ApiService, QueueItem } from '../../../core/api';
import { errorText } from '../../../core/http-error';

@Component({
  selector: 'app-dean-result',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dean-result.html',
  styleUrls: [
    '../dean-sections.css',
    '../dean-cards.css',
    '../dean-responsive.css',
  ],
})
export class DeanResult implements OnChanges {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  @Input({ required: true }) appointment!: QueueItem;

  @Output() saved = new EventEmitter<string>();
  @Output() closed = new EventEmitter<void>();

  resultComment = '';
  actionLoading = false;
  errorMessage = '';

  ngOnChanges(): void {
    this.resultComment = this.appointment.result_comment ?? '';
    this.errorMessage = '';
  }

  get canFinishAppointment(): boolean {
    return this.appointment.status === 'called';
  }

  saveResult(status: 'accepted' | 'no_show'): void {
    if (this.actionLoading) {
      return;
    }

    this.actionLoading = true;
    this.errorMessage = '';

    this.api.setAppointmentResult(this.appointment.id, {
      status,
      result_comment: this.resultComment.trim() || null,
    }).subscribe({
      next: () => {
        this.actionLoading = false;
        this.saved.emit(
          status === 'accepted'
            ? 'Приём успешно завершён.'
            : 'Отсутствие студента зафиксировано.',
        );
      },
      error: error => {
        this.actionLoading = false;
        this.errorMessage = errorText(error, 'Не удалось сохранить результат.');
        this.cdr.detectChanges();
      },
    });
  }
}
