import { DatePipe } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  inject,
} from '@angular/core';

import { RouterLink } from '@angular/router';

import {
  ApiService,
  StudentAppointment,
  StudentNotification,
} from '../core/api';

interface CancelAlert {
  notification: StudentNotification;
  appointment: StudentAppointment | undefined;
}

const POLL_INTERVAL_MS = 3000;
const DISMISSED_KEY = 'dismissed_call_alerts';
const DISMISSED_CANCEL_KEY = 'dismissed_cancel_alerts';
const TITLE_ALERT = 'Вас вызвали! — ДГТУ';
const TITLE_CANCEL = 'Приём отменён — ДГТУ';

@Component({
  selector: 'app-call-alert',
  standalone: true,
  imports: [DatePipe, RouterLink],
  templateUrl: './call-alert.html',
  styleUrl: './call-alert.css',
})
export class CallAlert implements OnInit, OnDestroy {
  @Output() changed = new EventEmitter<StudentAppointment[]>();

  private readonly api = inject(ApiService);
  private readonly cdr = inject(ChangeDetectorRef);

  calls: StudentAppointment[] = [];
  cancels: CancelAlert[] = [];

  private timer: ReturnType<typeof setInterval> | null = null;
  private lastSignature: string | null = null;
  private lastAppointments: StudentAppointment[] = [];
  private dismissed = this.readDismissed(DISMISSED_KEY);
  private dismissedCancels = this.readDismissed(DISMISSED_CANCEL_KEY);
  private notifications: StudentNotification[] = [];
  private originalTitle = document.title;

  ngOnInit(): void {
    if (!this.api.getToken()) {
      return;
    }

    this.poll();
    this.timer = setInterval(() => this.poll(), POLL_INTERVAL_MS);
  }

  ngOnDestroy(): void {
    if (this.timer !== null) {
      clearInterval(this.timer);
    }

    document.title = this.originalTitle;
  }

  dismiss(call: StudentAppointment): void {
    this.dismissed.add(call.id);
    this.saveDismissed(DISMISSED_KEY, this.dismissed);
    this.refreshCalls();
    this.cdr.detectChanges();
  }

  dismissCancel(item: CancelAlert): void {
    this.dismissedCancels.add(item.notification.id);
    this.saveDismissed(DISMISSED_CANCEL_KEY, this.dismissedCancels);
    this.refreshCalls();
    this.cdr.detectChanges();

    this.api.markNotificationRead(item.notification.id).subscribe({
      error: () => {
        /* не критично: окно уже закрыто и больше не покажется в этой сессии */
      },
    });
  }

  private poll(): void {
    this.api.getMyAppointments().subscribe({
      next: (appointments) => {
        const signature = appointments
          .map((appointment) => `${appointment.id}:${appointment.status}`)
          .join('|');

        const isChange =
          this.lastSignature !== null && signature !== this.lastSignature;

        this.lastSignature = signature;
        this.lastAppointments = appointments;
        this.refreshCalls();
        this.cdr.detectChanges();

        if (isChange) {
          this.changed.emit(appointments);
        }

        this.pollCancellations();
      },
      error: (error) => {
        if (error.status === 401 && this.timer !== null) {
          clearInterval(this.timer);
          this.timer = null;
        }
      },
    });
  }

  private pollCancellations(): void {
    this.api.getNotifications().subscribe({
      next: (notifications) => {
        this.notifications = notifications;
        this.refreshCalls();
        this.cdr.detectChanges();
      },
      error: () => {
        /* повторим при следующем опросе */
      },
    });
  }

  private refreshCalls(): void {
    this.calls = this.lastAppointments.filter(
      (appointment) =>
        appointment.status === 'called' && !this.dismissed.has(appointment.id),
    );

    this.cancels = this.notifications
      .filter(
        (notification) =>
          notification.kind === 'period_cancelled' &&
          notification.read_at === null &&
          !this.dismissedCancels.has(notification.id),
      )
      .map((notification) => ({
        notification,
        appointment: this.lastAppointments.find(
          (appointment) => appointment.id === notification.appointment_id,
        ),
      }));

    document.title =
      this.calls.length > 0
        ? TITLE_ALERT
        : this.cancels.length > 0
          ? TITLE_CANCEL
          : this.originalTitle;
  }

  private readDismissed(key: string): Set<number> {
    try {
      const parsed: unknown = JSON.parse(
        sessionStorage.getItem(key) ?? '[]',
      );

      return new Set(
        Array.isArray(parsed)
          ? parsed.filter((id): id is number => typeof id === 'number')
          : [],
      );
    } catch {
      return new Set();
    }
  }

  private saveDismissed(key: string, ids: Set<number>): void {
    try {
      sessionStorage.setItem(key, JSON.stringify([...ids]));
    } catch {
      /* хранилище недоступно, окно просто покажется снова */
    }
  }
}
