import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';

import {
  ApiService,
  User,
  PeriodScope,
  ReceptionPeriod,
  QueueItem,
} from '../../core/api';
import { errorText } from '../../core/http-error';
import { RoleAvatar } from '../../shared/role-avatar';
import { DeanPeriods } from './dean-periods/dean-periods';
import { DeanQueue } from './dean-queue/dean-queue';

@Component({
  selector: 'app-dean-dashboard',
  standalone: true,
  imports: [CommonModule, RoleAvatar, DeanPeriods, DeanQueue],
  templateUrl: './dean-dashboard.html',
  styleUrls: [
    './dean-dashboard.css',
    './dean-sections.css',
    './dean-cards.css',
    './dean-responsive.css',
  ],
})
export class DeanDashboard implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  user: User | null = null;

  periods: ReceptionPeriod[] = [];
  scope: PeriodScope = 'upcoming';
  queue: QueueItem[] = [];
  selectedPeriod: ReceptionPeriod | null = null;

  loading = false;
  queueLoading = false;
  errorMessage = '';

  ngOnInit(): void {
    if (!this.api.getToken()) {
      window.location.href = '/login';
      return;
    }

    this.loadProfile();
    this.loadPeriods();
  }

  private loadProfile(): void {
    this.api.getMe().subscribe({
      next: user => {
        this.user = user;
        this.cdr.detectChanges();

        if (user.role !== 'dean') {
          this.api.logout();
          window.location.href = '/login';
        }
      },
      error: error => {
        this.user = null;

        if (this.handleUnauthorized(error)) {
          return;
        }

        this.errorMessage =
          'Не удалось загрузить профиль пользователя. Попробуйте обновить страницу.';
        this.cdr.detectChanges();
      },
    });
  }

  get canCancelReception(): boolean {
    return (
      this.scope === 'upcoming' &&
      this.selectedPeriod !== null &&
      this.selectedPeriod.status === 'open'
    );
  }

  get activeCount(): number {
    return this.queue.filter(item => item.status === 'active').length;
  }

  get calledCount(): number {
    return this.queue.filter(item => item.status === 'called').length;
  }

  setScope(scope: PeriodScope): void {
    if (this.scope === scope) {
      return;
    }

    this.scope = scope;
    this.selectedPeriod = null;
    this.queue = [];
    this.loadPeriods();
  }

  loadPeriods(): void {
    this.loading = true;
    this.errorMessage = '';
    this.cdr.detectChanges();

    this.api.getPeriods(this.scope).subscribe({
      next: periods => {
        this.periods = periods;
        this.loading = false;

        if (periods.length > 0) {
          this.selectPeriod(periods[0]);
        }

        this.cdr.detectChanges();
      },
      error: error => {
        this.loading = false;

        if (this.handleUnauthorized(error)) {
          return;
        }

        this.errorMessage =
          'Не удалось загрузить приёмные периоды. Проверьте подключение к серверу.';
        this.cdr.detectChanges();
      },
    });
  }

  selectPeriod(period: ReceptionPeriod): void {
    this.selectedPeriod = period;
    this.loadQueue(period.id);
  }

  reloadQueue(): void {
    if (this.selectedPeriod) {
      this.loadQueue(this.selectedPeriod.id);
    }
  }

  onPeriodCancelled(): void {
    this.selectedPeriod = null;
    this.queue = [];
    this.loadPeriods();
  }

  private loadQueue(periodId: number): void {
    this.queueLoading = true;
    this.errorMessage = '';

    this.api.getQueue(periodId).subscribe({
      next: queue => {
        this.queue = queue;
        this.queueLoading = false;
        this.cdr.detectChanges();
      },
      error: error => {
        this.queue = [];
        this.queueLoading = false;

        if (this.handleUnauthorized(error)) {
          return;
        }

        this.errorMessage = errorText(error, 'Не удалось загрузить очередь.');
        this.cdr.detectChanges();
      },
    });
  }

  private handleUnauthorized(error: any): boolean {
    if (error?.status !== 401) {
      return false;
    }

    this.api.logout();
    window.location.href = '/login';
    return true;
  }

  scrollTo(event: Event, id: string): void {
    event.preventDefault();

    if (id === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    document.getElementById(id)?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    });
  }

  logout(): void {
    this.api.logout();
    window.location.href = '/login';
  }
}
