import {
  Component,
  HostListener,
  OnInit,
  inject,
  ChangeDetectorRef,
} from '@angular/core';

import { NgClass } from '@angular/common';
import { RouterLink, Router } from '@angular/router';

import {
  ApiService,
  User,
  AppealTopic,
  StudentAppointment,
  StudentNotification,
} from '../../core/api';
import { formatDate, formatTime, studentStatusLabel } from '../../core/format';
import { RoleAvatar } from '../../shared/role-avatar';
import { CallAlert } from '../../shared/call-alert';
import { SectionNav } from '../../shared/section-nav';
import { StudentAppointmentList } from './student-appointment-list/student-appointment-list';
import { StudentNotifications } from './student-notifications/student-notifications';
import {
  getReadNotificationIds,
  saveReadNotificationIds,
} from './student-notifications/notification-reads';
import { StudentProfile } from './student-profile/student-profile';

@Component({
  selector: 'app-student-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    NgClass,
    RoleAvatar,
    CallAlert,
    StudentAppointmentList,
    StudentNotifications,
    StudentProfile,
  ],
  templateUrl: './student-dashboard.html',
  styleUrls: [
    './student-dashboard.css',
    './student-sections.css',
    './student-profile.css',
    './student-responsive.css',
  ],
})
export class StudentDashboard implements OnInit {
  private readonly api = inject(ApiService);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly nav = new SectionNav(['top', 'appointments', 'notifications', 'profile']);

  user: User | null = null;
  appointments: StudentAppointment[] = [];
  notifications: StudentNotification[] = [];
  topics: AppealTopic[] = [];

  loading = true;
  errorMessage = '';

  readonly formatDate = formatDate;
  readonly formatTime = formatTime;
  readonly getStatusLabel = studentStatusLabel;

  ngOnInit(): void {
    if (!this.api.getToken()) {
      this.router.navigate(['/login']);
      return;
    }

    this.api.getMe().subscribe({
      next: user => {
        this.user = user;
        this.loading = false;
        this.cdr.detectChanges();

        if (user.faculty_id != null) {
          this.loadTopics(user.faculty_id);
        }
      },
      error: error => {
        this.loading = false;

        if (error.status === 401) {
          this.api.logout();
          this.router.navigate(['/login']);
          return;
        }

        this.errorMessage = 'Не удалось загрузить данные пользователя.';
        this.cdr.detectChanges();
      },
    });

    this.loadAppointments();
    this.loadNotifications();
  }

  loadAppointments(): void {
    this.api.getMyAppointments().subscribe({
      next: appointments => {
        this.appointments = appointments;
        this.cdr.detectChanges();
      },
      error: error => console.error('Ошибка загрузки записей:', error),
    });
  }

  loadNotifications(): void {
    this.api.getNotifications().subscribe({
      next: notifications => {
        const readIds = getReadNotificationIds();

        this.notifications = notifications.map(notification =>
          readIds.includes(notification.id)
            ? {
                ...notification,
                read_at: notification.read_at || new Date().toISOString(),
              }
            : notification,
        );

        this.cdr.detectChanges();
      },
      error: error => console.error('Ошибка загрузки уведомлений:', error),
    });
  }

  onAppointmentsChanged(): void {
    this.loadAppointments();
    this.loadNotifications();
  }

  private loadTopics(facultyId: number): void {
    this.api.getTopics(facultyId).subscribe({
      next: topics => {
        this.topics = topics;
        this.cdr.detectChanges();
      },
      error: error => console.error('Ошибка загрузки тем:', error),
    });
  }

  markNotificationAsRead(notification: StudentNotification): void {
    if (notification.read_at !== null) {
      return;
    }

    const readIds = getReadNotificationIds();

    if (!readIds.includes(notification.id)) {
      readIds.push(notification.id);
      saveReadNotificationIds(readIds);
    }

    notification.read_at = new Date().toISOString();
  }

  markAllNotificationsAsRead(): void {
    const readIds = getReadNotificationIds();

    this.notifications.forEach(notification => {
      if (notification.read_at === null) {
        notification.read_at = new Date().toISOString();
      }

      if (!readIds.includes(notification.id)) {
        readIds.push(notification.id);
      }
    });

    saveReadNotificationIds(readIds);
  }

  openNotifications(): void {
    this.markAllNotificationsAsRead();
    this.nav.goTo('notifications');
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.nav.update();
  }

  logout(): void {
    this.api.logout();
    this.router.navigate(['/login']);
  }

  get totalAppointments(): number {
    return this.appointments.length;
  }

  get visibleAppointments(): StudentAppointment[] {
    return this.appointments.filter(
      appointment =>
        appointment.status === 'active' || appointment.status === 'called',
    );
  }

  get upcomingAppointments(): StudentAppointment[] {
    return this.appointments.filter(
      appointment =>
        appointment.status === 'called' ||
        (appointment.status === 'active' &&
          this.getStartTime(appointment) > Date.now()),
    );
  }

  get completedAppointments(): StudentAppointment[] {
    return this.appointments.filter(
      appointment =>
        appointment.status === 'accepted' || appointment.status === 'no_show',
    );
  }

  get unreadNotifications(): number {
    return this.notifications.filter(
      notification => notification.read_at === null,
    ).length;
  }

  get nextAppointment(): StudentAppointment | null {
    const called = this.upcomingAppointments.find(
      appointment => appointment.status === 'called',
    );

    if (called) {
      return called;
    }

    const sorted = [...this.upcomingAppointments].sort(
      (a, b) => this.getStartTime(a) - this.getStartTime(b),
    );

    return sorted[0] ?? null;
  }

  private getStartTime(appointment: StudentAppointment): number {
    return appointment.slot_start
      ? new Date(appointment.slot_start).getTime()
      : 0;
  }

  getTopicTitle(appointment: StudentAppointment): string {
    if (appointment.topic_id == null) {
      return 'Другое';
    }

    return (
      this.topics.find(topic => topic.id === appointment.topic_id)?.title ??
      'Тема обращения'
    );
  }

  get studentName(): string {
    return this.user?.full_name || 'Студент';
  }
}
