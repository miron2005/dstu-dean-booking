import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import {
  ApiService,
  Faculty,
  User,
  UserCreate,
  UserUpdate,
} from '../../../core/api';
import { errorText } from '../../../core/http-error';

type UserRole = 'student' | 'secretary' | 'dean' | 'admin';

const ROLE_NAMES: Record<string, string> = {
  student: 'Студент',
  secretary: 'Секретарь',
  dean: 'Декан',
  admin: 'Администратор',
};

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-users.html',
  styleUrls: ['../admin-sections.css', '../admin-responsive.css'],
})
export class AdminUsers {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  @Input() users: User[] = [];
  @Input() faculties: Faculty[] = [];
  @Input() currentUserId: number | null = null;
  @Input() loading = false;

  @Output() changed = new EventEmitter<void>();

  showForm = false;
  saving = false;
  error = '';
  success = '';
  editingUserId: number | null = null;

  form = this.emptyForm();

  private emptyForm() {
    return {
      full_name: '',
      email: '',
      password: '',
      role: 'student' as UserRole,
      faculty_id: null as number | null,
    };
  }

  get editingSelf(): boolean {
    return this.editingUserId !== null && this.editingUserId === this.currentUserId;
  }

  get existingDean(): User | null {
    if (this.form.role !== 'dean' || this.form.faculty_id === null) {
      return null;
    }

    return this.users.find(
      user =>
        user.role === 'dean' &&
        user.is_active &&
        user.faculty_id === this.form.faculty_id &&
        user.id !== this.editingUserId,
    ) ?? null;
  }

  isSelf(user: User): boolean {
    return user.id === this.currentUserId;
  }

  get facultyOptions(): Faculty[] {
    return this.faculties.filter(
      faculty => faculty.is_active || faculty.id === this.form.faculty_id,
    );
  }

  getRoleName(role: string): string {
    return ROLE_NAMES[role] || role;
  }

  getFacultyName(facultyId: number | null): string {
    if (facultyId === null) {
      return 'Не указан';
    }

    return this.faculties.find(faculty => faculty.id === facultyId)?.name
      || 'Не найден';
  }

  toggleForm(): void {
    if (this.showForm) {
      this.cancelForm();
      return;
    }

    this.showForm = true;
  }

  editUser(user: User): void {
    this.editingUserId = user.id;
    this.error = '';
    this.success = '';

    this.form = {
      full_name: user.full_name,
      email: user.email,
      password: '',
      role: user.role as UserRole,
      faculty_id: user.faculty_id,
    };

    this.showForm = true;
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingUserId = null;
    this.form = this.emptyForm();
  }

  saveUser(): void {
    this.success = '';

    if (!this.form.full_name.trim()) {
      this.error = 'Укажите ФИО пользователя';
      return;
    }

    if (!this.editingUserId && !this.form.email.trim()) {
      this.error = 'Укажите электронную почту';
      return;
    }

    if (!this.editingUserId && !this.form.password.trim()) {
      this.error = 'Укажите пароль';
      return;
    }

    if (this.existingDean) {
      this.error = `На факультете уже есть декан: ${this.existingDean.full_name}`;
      return;
    }

    this.error = '';
    this.saving = true;

    const request = this.editingUserId !== null
      ? this.api.updateUser(this.editingUserId, this.updateData())
      : this.api.createUser(this.createData());

    const fallback = this.editingUserId !== null
      ? 'Не удалось изменить пользователя'
      : 'Не удалось создать пользователя';

    request.subscribe({
      next: () => {
        this.cancelForm();
        this.saving = false;
        this.changed.emit();
      },
      error: err => {
        this.error = errorText(err, fallback);
        this.saving = false;
        this.cdr.detectChanges();
      },
    });
  }

  private updateData(): UserUpdate {
    return {
      full_name: this.form.full_name.trim(),
      role: this.form.role,
      faculty_id: this.form.faculty_id,
    };
  }

  private createData(): UserCreate {
    return {
      full_name: this.form.full_name.trim(),
      email: this.form.email.trim(),
      password: this.form.password,
      role: this.form.role,
      faculty_id: this.form.faculty_id,
    };
  }

  toggleUserStatus(user: User): void {
    if (this.isSelf(user)) {
      return;
    }

    const action = user.is_active ? 'отключить' : 'включить';

    if (!confirm(
      `Вы действительно хотите ${action} пользователя ${user.full_name}?`
    )) {
      return;
    }

    this.error = '';
    this.success = '';

    this.api.updateUser(user.id, {
      is_active: !user.is_active,
    }).subscribe({
      next: () => this.changed.emit(),
      error: err => {
        this.error = errorText(err, 'Не удалось изменить статус пользователя');
        this.cdr.detectChanges();
      },
    });
  }

  canDeleteUser(user: User): boolean {
    return user.role !== 'admin' && user.id !== this.currentUserId;
  }

  deleteUser(user: User): void {
    if (!this.canDeleteUser(user)) {
      return;
    }

    const confirmed = confirm(
      `Удалить пользователя ${user.full_name} (${user.email}) навсегда?\n\n` +
      'Будут удалены также его периоды приёма и записи студентов. ' +
      'Действие необратимо.',
    );

    if (!confirmed) {
      return;
    }

    this.error = '';
    this.success = '';

    this.api.deleteUser(user.id).subscribe({
      next: () => {
        this.success = `Пользователь ${user.full_name} удалён`;
        this.changed.emit();
      },
      error: err => {
        this.error = errorText(err, 'Не удалось удалить пользователя');
        this.cdr.detectChanges();
      },
    });
  }
}
