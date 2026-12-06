import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

import {
  ApiService,
  PeriodScope,
  ReceptionPeriod,
  User,
} from '../../core/api';
import { errorText } from '../../core/http-error';
import { RoleAvatar } from '../../shared/role-avatar';
import { SecretaryPeriodForm } from './secretary-period-form/secretary-period-form';
import { SecretaryPeriods } from './secretary-periods/secretary-periods';
import { SecretaryTopics } from './secretary-topics/secretary-topics';

@Component({
  selector: 'app-secretary-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RoleAvatar,
    SecretaryPeriodForm,
    SecretaryPeriods,
    SecretaryTopics,
  ],
  templateUrl: './secretary-dashboard.html',
  styleUrls: [
    './secretary-dashboard.css',
    './secretary-sections.css',
    './secretary-responsive.css',
  ],
})
export class SecretaryDashboard implements OnInit {
  user: User | null = null;
  periods: ReceptionPeriod[] = [];
  scope: PeriodScope = 'upcoming';
  editingPeriod: ReceptionPeriod | null = null;

  loading = false;
  errorMessage = '';

  constructor(
    private api: ApiService,
    private router: Router,
    private cdr: ChangeDetectorRef,
  ) {}

  ngOnInit(): void {
    if (!this.api.getToken()) {
      this.router.navigate(['/login']);
      return;
    }

    this.api.getMe().subscribe({
      next: user => {
        if (user.role !== 'secretary') {
          this.router.navigate(['/']);
          return;
        }

        this.user = user;
        this.cdr.detectChanges();
        this.loadPeriods();
      },
      error: () => {
        this.api.logout();
        this.router.navigate(['/login']);
      },
    });
  }

  get activePeriodsCount(): number {
    return this.periods.filter(period => period.status === 'open').length;
  }

  get cancelledPeriodsCount(): number {
    return this.periods.filter(period => period.status === 'cancelled').length;
  }

  get freePlacesCount(): number {
    return this.periods
      .filter(period => period.status === 'open')
      .reduce((sum, period) => sum + Number(period.free_places || 0), 0);
  }

  setScope(scope: PeriodScope): void {
    if (this.scope === scope) {
      return;
    }

    this.scope = scope;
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
        this.cdr.detectChanges();
      },
      error: error => {
        this.errorMessage = errorText(error, 'Не удалось загрузить периоды приёма');
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  editPeriod(period: ReceptionPeriod): void {
    this.editingPeriod = period;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  onPeriodSaved(): void {
    this.editingPeriod = null;
    this.loadPeriods();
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
    this.router.navigate(['/login']);
  }
}
