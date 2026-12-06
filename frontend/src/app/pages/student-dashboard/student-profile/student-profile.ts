import {
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  Output,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

import { ApiService, User } from '../../../core/api';
import { errorText } from '../../../core/http-error';
import { RoleAvatar } from '../../../shared/role-avatar';

@Component({
  selector: 'app-student-profile',
  standalone: true,
  imports: [FormsModule, RoleAvatar],
  templateUrl: './student-profile.html',
  styleUrls: [
    '../student-sections.css',
    '../student-profile.css',
    '../student-responsive.css',
  ],
})
export class StudentProfile {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  @Input() user: User | null = null;

  @Output() userChange = new EventEmitter<User>();

  editingProfile = false;
  profileName = '';
  profileGroup = '';
  profileSaving = false;
  profileError = '';

  startProfileEdit(): void {
    this.profileName = this.user?.full_name ?? '';
    this.profileGroup = this.user?.group_name ?? '';
    this.profileError = '';
    this.editingProfile = true;
  }

  cancelProfileEdit(): void {
    this.editingProfile = false;
    this.profileError = '';
  }

  saveProfile(): void {
    const fullName = this.profileName.trim();
    const groupName = this.profileGroup.trim();

    if (!fullName || !groupName) {
      this.profileError = 'Укажите ФИО и группу.';
      return;
    }

    this.profileSaving = true;
    this.profileError = '';

    this.api.updateMe({ full_name: fullName, group_name: groupName }).subscribe({
      next: user => {
        this.editingProfile = false;
        this.profileSaving = false;
        this.userChange.emit(user);
        this.cdr.detectChanges();
      },
      error: error => {
        this.profileError = errorText(error, 'Не удалось сохранить профиль.');
        this.profileSaving = false;
        this.cdr.detectChanges();
      },
    });
  }
}
