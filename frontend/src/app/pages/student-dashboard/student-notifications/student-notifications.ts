import { Component, EventEmitter, Input, Output } from '@angular/core';

import { StudentNotification } from '../../../core/api';
import { formatDate, formatTime } from '../../../core/format';

@Component({
  selector: 'app-student-notifications',
  standalone: true,
  templateUrl: './student-notifications.html',
  styleUrls: ['../student-sections.css', '../student-responsive.css'],
})
export class StudentNotifications {
  @Input() notifications: StudentNotification[] = [];

  @Output() read = new EventEmitter<StudentNotification>();

  readonly formatDate = formatDate;
  readonly formatTime = formatTime;

  trackById(_index: number, item: { id: number }): number {
    return item.id;
  }
}
