import {
  Component,
  OnInit,
  inject,
  ChangeDetectorRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';

import { ApiService, User, Faculty } from '../../core/api';
import { errorText } from '../../core/http-error';
import { RoleAvatar } from '../../shared/role-avatar';
import { AdminUsers } from './admin-users/admin-users';
import { AdminFaculties } from './admin-faculties/admin-faculties';

type AdminTab = 'users' | 'faculties';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RoleAvatar, AdminUsers, AdminFaculties],
  templateUrl: './admin-dashboard.html',
  styleUrls: [
    './admin-dashboard.css',
    './admin-sections.css',
    './admin-responsive.css',
  ],
})
export class AdminDashboard implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  activeTab: AdminTab = 'users';

  users: User[] = [];
  faculties: Faculty[] = [];

  loading = true;
  error = '';
  currentUserId: number | null = null;

  ngOnInit(): void {
    if (!this.api.getToken()) {
      window.location.href = '/login';
      return;
    }

    this.api.getMe().subscribe({
      next: user => {
        if (user.role !== 'admin') {
          window.location.href = '/';
          return;
        }

        this.currentUserId = user.id;
        this.loadData();
      },
      error: () => {
        this.api.logout();
        window.location.href = '/login';
      },
    });
  }

  get activeFacultiesCount(): number {
    return this.faculties.filter(faculty => faculty.is_active).length;
  }

  get activeUsersCount(): number {
    return this.users.filter(user => user.is_active).length;
  }

  loadData(): void {
    this.loading = true;
    this.error = '';

    this.api.getUsers().subscribe({
      next: users => {
        this.api.getAllFaculties().subscribe({
          next: faculties => {
            this.faculties = faculties;
            this.users = this.sortUsers(users);
            this.loading = false;
            this.cdr.detectChanges();
          },
          error: err => this.showLoadError(err, 'Не удалось загрузить факультеты'),
        });
      },
      error: err => this.showLoadError(err, 'Не удалось загрузить пользователей'),
    });
  }

  private showLoadError(err: any, fallback: string): void {
    this.error = errorText(err, fallback);
    this.loading = false;
    this.cdr.detectChanges();
  }

  private facultyName(facultyId: number | null): string {
    return this.faculties.find(faculty => faculty.id === facultyId)?.name ?? '';
  }

  private sortUsers(users: User[]): User[] {
    const collator = new Intl.Collator('ru');

    const roleGroup = (role: string): number =>
      role === 'admin' ? 0 : role === 'student' ? 2 : 1;

    const staffOrder = (role: string): number => (role === 'dean' ? 0 : 1);

    return [...users].sort((a, b) => {
      const groupDiff = roleGroup(a.role) - roleGroup(b.role);

      if (groupDiff !== 0) {
        return groupDiff;
      }

      if (a.role !== 'admin') {
        const facultyDiff = collator.compare(
          this.facultyName(a.faculty_id),
          this.facultyName(b.faculty_id),
        );

        if (facultyDiff !== 0) {
          return facultyDiff;
        }
      }

      if (roleGroup(a.role) === 1) {
        const staffDiff = staffOrder(a.role) - staffOrder(b.role);

        if (staffDiff !== 0) {
          return staffDiff;
        }
      }

      if (a.role === 'student') {
        const groupName = collator.compare(
          a.group_name ?? '',
          b.group_name ?? '',
        );

        if (groupName !== 0) {
          return groupName;
        }
      }

      return collator.compare(a.full_name, b.full_name);
    });
  }

  logout(): void {
    this.api.logout();
    window.location.href = '/login';
  }
}
