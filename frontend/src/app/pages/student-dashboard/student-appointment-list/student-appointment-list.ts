import { Component, Input } from '@angular/core';
import { NgClass } from '@angular/common';

import { AppealTopic, StudentAppointment } from '../../../core/api';
import { formatDate, formatTime, studentStatusLabel } from '../../../core/format';

@Component({
  selector: 'app-student-appointment-list',
  standalone: true,
  imports: [NgClass],
  templateUrl: './student-appointment-list.html',
  styleUrls: ['../student-sections.css', '../student-responsive.css'],
})
export class StudentAppointmentList {
  @Input() appointments: StudentAppointment[] = [];
  @Input() topics: AppealTopic[] = [];

  readonly formatDate = formatDate;
  readonly formatTime = formatTime;
  readonly getStatusLabel = studentStatusLabel;

  topicTitle(appointment: StudentAppointment): string {
    if (appointment.topic_id == null) {
      return 'Другое';
    }

    return (
      this.topics.find(topic => topic.id === appointment.topic_id)?.title ??
      'Тема обращения'
    );
  }

  trackById(_index: number, item: { id: number }): number {
    return item.id;
  }
}
