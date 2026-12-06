import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  OnInit,
  Output,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  ApiService,
  Dean,
  PeriodUpdate,
  ReceptionPeriod,
  User,
} from '../../../core/api';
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
export class SecretaryPeriodForm implements OnInit, OnChanges {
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

  deans: Dean[] = [];

  form = this.emptyForm();

  ngOnInit(): void {
    this.api.getDeans().subscribe({
      next: deans => {
        this.deans = deans;

        if (this.form.dean_id === null && deans.length === 1) {
          this.form.dean_id = deans[0].id;
        }

        this.cdr.detectChanges();
      },
    });
  }

  get locked(): boolean {
    return !!this.period && this.period.booked_places > 0;
  }

  get deanName(): string {
    return this.deans.find(dean => dean.id === this.form.dean_id)?.full_name
      || this.user?.dean_name
      || 'декан факультета';
  }

  ngOnChanges(): void {
    this.errorMessage = '';

    if (this.period) {
      this.successMessage = '';
      this.form = {
        starts_at: toLocalDateTime(this.period.starts_at),
        ends_at: toLocalDateTime(this.period.ends_at),
        slot_minutes: this.period.slot_minutes,
        room: this.period.room ?? '',
        dean_id: this.period.dean_id as number | null,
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
      dean_id: (this.deans?.length === 1 ? this.deans[0].id : null) as number | null,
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

    if (this.deans.length > 1 && this.form.dean_id === null) {
      return 'Выберите декана, который ведёт приём';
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

  private changedFields(data: {
    starts_at: string;
    ends_at: string;
    slot_minutes: number;
    room: string;
    dean_id: number | null;
  }): PeriodUpdate {
    const period = this.period!;
    const changes: PeriodUpdate = {};

    if (!sameTime(data.starts_at, period.starts_at)) {
      changes.starts_at = data.starts_at;
    }

    if (!sameTime(data.ends_at, period.ends_at)) {
      changes.ends_at = data.ends_at;
    }

    if (data.slot_minutes !== period.slot_minutes) {
      changes.slot_minutes = data.slot_minutes;
    }

    if (data.room !== (period.room ?? '')) {
      changes.room = data.room;
    }

    if (data.dean_id !== null && data.dean_id !== period.dean_id) {
      changes.dean_id = data.dean_id;
    }

    return changes;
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
      dean_id: this.form.dean_id,
    };

    const isEditing = this.period !== null;
    const changes = isEditing ? this.changedFields(data) : null;

    if (changes && Object.keys(changes).length === 0) {
      this.errorMessage = 'Вы ничего не изменили';
      return;
    }

    this.saving = true;

    const request = isEditing
      ? this.api.updatePeriod(this.period!.id, changes!)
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

function sameTime(a: string, b: string): boolean {
  return new Date(a).getTime() === new Date(b).getTime();
}

function toLocalDateTime(value: string): string {
  const date = new Date(value);
  const offset = date.getTimezoneOffset();

  return new Date(date.getTime() - offset * 60000)
    .toISOString()
    .slice(0, 16);
}
