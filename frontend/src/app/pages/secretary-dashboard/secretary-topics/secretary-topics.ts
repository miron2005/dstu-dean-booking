import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { ApiService, AppealTopic } from '../../../core/api';
import { errorText } from '../../../core/http-error';

@Component({
  selector: 'app-secretary-topics',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './secretary-topics.html',
  styleUrls: ['../secretary-sections.css', '../secretary-responsive.css'],
})
export class SecretaryTopics implements OnInit {
  private api = inject(ApiService);
  private cdr = inject(ChangeDetectorRef);

  topics: AppealTopic[] = [];
  loadingTopics = false;
  savingTopic = false;
  topicError = '';
  topicSuccess = '';
  editingTopicId: number | null = null;

  topicForm = {
    title: '',
    description: '',
  };

  ngOnInit(): void {
    this.loadTopics();
  }

  loadTopics(): void {
    this.loadingTopics = true;

    this.api.getManagedTopics().subscribe({
      next: topics => {
        this.topics = topics;
        this.loadingTopics = false;
        this.cdr.detectChanges();
      },
      error: error => {
        this.topicError = errorText(error, 'Не удалось загрузить темы обращений');
        this.loadingTopics = false;
        this.cdr.detectChanges();
      },
    });
  }

  saveTopic(): void {
    this.topicError = '';
    this.topicSuccess = '';

    const title = this.topicForm.title.trim();

    if (!title) {
      this.topicError = 'Укажите название темы';
      return;
    }

    const data = {
      title,
      description: this.topicForm.description.trim() || null,
    };

    this.savingTopic = true;

    const isEditing = this.editingTopicId !== null;

    const request = isEditing
      ? this.api.updateTopic(this.editingTopicId!, data)
      : this.api.createTopic(data);

    request.subscribe({
      next: () => {
        this.topicSuccess = isEditing ? 'Тема обновлена' : 'Тема добавлена';
        this.resetTopicForm();
        this.savingTopic = false;
        this.loadTopics();
      },
      error: error => {
        this.topicError = errorText(error, 'Не удалось сохранить тему');
        this.savingTopic = false;
        this.cdr.detectChanges();
      },
    });
  }

  editTopic(topic: AppealTopic): void {
    this.editingTopicId = topic.id;
    this.topicForm = {
      title: topic.title,
      description: topic.description ?? '',
    };
    this.topicError = '';
    this.topicSuccess = '';
  }

  toggleTopic(topic: AppealTopic): void {
    this.topicError = '';
    this.topicSuccess = '';

    this.api.updateTopic(topic.id, { is_active: !topic.is_active }).subscribe({
      next: () => {
        this.topicSuccess = topic.is_active
          ? 'Тема отключена'
          : 'Тема снова доступна студентам';
        this.loadTopics();
      },
      error: error => {
        this.topicError = errorText(error, 'Не удалось изменить тему');
        this.cdr.detectChanges();
      },
    });
  }

  resetTopicForm(): void {
    this.editingTopicId = null;
    this.topicForm = { title: '', description: '' };
  }
}
