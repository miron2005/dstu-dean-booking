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

import { ApiService, Faculty } from '../../../core/api';
import { errorText } from '../../../core/http-error';

@Component({
  selector: 'app-admin-faculties',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-faculties.html',
  styleUrls: ['../admin-sections.css', '../admin-responsive.css'],
})
export class AdminFaculties {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  @Input() faculties: Faculty[] = [];
  @Input() loading = false;

  @Output() changed = new EventEmitter<void>();

  showForm = false;
  saving = false;
  error = '';
  editingFacultyId: number | null = null;
  name = '';

  get duplicateName(): boolean {
    const name = this.name.trim().toLowerCase();

    return !!name && this.faculties.some(
      faculty =>
        faculty.id !== this.editingFacultyId &&
        faculty.name.trim().toLowerCase() === name,
    );
  }

  toggleForm(): void {
    if (this.showForm) {
      this.cancelForm();
      return;
    }

    this.showForm = true;
  }

  editFaculty(faculty: Faculty): void {
    this.editingFacultyId = faculty.id;
    this.name = faculty.name;
    this.error = '';
    this.showForm = true;
  }

  cancelForm(): void {
    this.showForm = false;
    this.editingFacultyId = null;
    this.name = '';
  }

  saveFaculty(): void {
    const name = this.name.trim();

    if (!name) {
      this.error = 'Укажите название факультета';
      return;
    }

    if (this.duplicateName) {
      this.error = 'Факультет с таким названием уже есть';
      return;
    }

    this.error = '';
    this.saving = true;

    const request = this.editingFacultyId !== null
      ? this.api.updateFaculty(this.editingFacultyId, { name })
      : this.api.createFaculty({ name });

    const fallback = this.editingFacultyId !== null
      ? 'Не удалось изменить факультет'
      : 'Не удалось создать факультет';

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

  toggleFacultyStatus(faculty: Faculty): void {
    const action = faculty.is_active ? 'отключить' : 'включить';

    if (!confirm(
      `Вы действительно хотите ${action} факультет «${faculty.name}»?`
    )) {
      return;
    }

    this.error = '';

    this.api.updateFaculty(faculty.id, {
      is_active: !faculty.is_active,
    }).subscribe({
      next: () => this.changed.emit(),
      error: err => {
        this.error = errorText(err, 'Не удалось изменить статус факультета');
        this.cdr.detectChanges();
      },
    });
  }
}
