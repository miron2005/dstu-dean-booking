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

import { ApiService, ReceptionPeriod, User } from '../../../core/api';
import { errorText } from '../../../core/http-error';

const MIN_SLOT_MINUTES = 5;
const MAX_SLOT_MINUTES = 120;

@Component({
  selector: 'app-secretary-period-form',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './secretary-period-form.html',
  styleUrls: ['../secretary-sections.css', '../secretary-responsive.css'],
})
export class SecretaryPeriodForm implements OnChanges {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  @Input() user: User | null = null;
  @Input() period: ReceptionPeriod | null = null;

  @Output() saved = new EventEmitter<void>();
  @Output() cancelled = new EventEmitter<void>();

  readonly minSlotMinutes = MIN_SLOT_MINUTES;
  readonly maxSlotMinutes = MAX_SLOT_MINUTES;

  saving = false;
  errorMessage = '';
  successMessage = '';

  form = this.emptyForm();

  ngOnChanges(): void {
    this.errorMessage = '';

    if (this.period) {
      this.successMessage = '';
      this.form = {
        starts_at: toLocalDateTime(this.period.starts_at),
        ends_at: toLocalDateTime(this.period.ends_at),
        slot_minutes: this.period.slot_minutes,
        room: this.period.room ?? '',
      };
    } else {
      this.form = this.emptyForm();
    }
  }

  private emptyForm() {
    return {
      starts_at: '',
      ends_at: '',
      slot_minutes: 15 as number | null,
      room: '',
    };
  }

  get slotMinutes(): number {
    return Number(this.form.slot_minutes);
  }

  get isSlotMinutesValid(): boolean {
    return (
      Number.isInteger(this.slotMinutes) &&
      this.slotMinutes >= MIN_SLOT_MINUTES &&
      this.slotMinutes <= MAX_SLOT_MINUTES
    );
  }

  get totalMinutes(): number {
    const start = new Date(this.form.starts_at).getTime();
    const end = new Date(this.form.ends_at).getTime();

    if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
      return 0;
    }

    return Math.floor((end - start) / 60000);
  }

  get slotsPreview(): number {
    if (!this.isSlotMinutesValid) {
      return 0;
    }

    return Math.floor(this.totalMinutes / this.slotMinutes);
  }

  get leftoverMinutes(): number {
    return this.isSlotMinutesValid
      ? this.totalMinutes - this.slotsPreview * this.slotMinutes
      : 0;
  }

  private validate(): string {
    if (!this.form.starts_at || !this.form.ends_at) {
      return 'Укажите начало и окончание приёма';
    }

    if (!this.form.room.trim()) {
      return 'Укажите аудиторию, в которой пройдёт приём';
    }

    if (!this.isSlotMinutesValid) {
      return `Длительность одного приёма: целое число минут от ${MIN_SLOT_MINUTES} до ${MAX_SLOT_MINUTES}`;
    }

    const startsAt = new Date(this.form.starts_at);
    const endsAt = new Date(this.form.ends_at);

    if (Number.isNaN(startsAt.getTime()) || Number.isNaN(endsAt.getTime())) {
      return 'Указана некорректная дата';
    }

    if (endsAt <= startsAt) {
      return 'Время окончания должно быть позже начала';
    }

    if (this.slotsPreview < 1) {
      return 'В этом интервале не помещается ни одного окна';
    }

    return '';
  }

  submitForm(): void {
    this.successMessage = '';
    this.errorMessage = this.validate();

    if (this.errorMessage) {
      return;
    }

    const data = {
      starts_at: new Date(this.form.starts_at).toISOString(),
      ends_at: new Date(this.form.ends_at).toISOString(),
      slot_minutes: this.slotMinutes,
      room: this.form.room.trim(),
    };

    this.saving = true;

    const isEditing = this.period !== null;

    const request = isEditing
      ? this.api.updatePeriod(this.period!.id, data)
      : this.api.createPeriod(data);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.form = this.emptyForm();
        this.saved.emit();
        this.successMessage = isEditing
          ? 'Период приёма обновлён'
          : 'Период приёма создан';
        this.cdr.detectChanges();
      },
      error: error => {
        this.errorMessage = errorText(error, 'Не удалось сохранить период приёма');
        this.saving = false;
        this.cdr.detectChanges();
      },
    });
  }
}

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16);
}
