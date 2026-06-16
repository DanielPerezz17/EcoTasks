import { Component, EventEmitter, Input, OnChanges, Output, SimpleChanges } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Task } from '../../models/task.model';

type TaskFormValue = Omit<Task, 'id' | 'userEmail'>;
export type TaskSaveValue = TaskFormValue | (TaskFormValue & { id: number });

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './task-form.component.html'
})
export class TaskFormComponent implements OnChanges {
  @Input() taskToEdit: Task | null = null;
  @Output() saveTask = new EventEmitter<TaskSaveValue>();
  @Output() cancelEdit = new EventEmitter<void>();

  task: TaskFormValue = this.emptyTask();
  editingId: number | null = null;

  categories = ['Reciclaje', 'Agua', 'Energía', 'Biodiversidad', 'Movilidad'];
  priorities: Task['priority'][] = ['Baja', 'Media', 'Alta'];

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['taskToEdit'] && this.taskToEdit) {
      this.editingId = this.taskToEdit.id;
      const { id, userEmail, ...taskData } = this.taskToEdit;
      this.task = taskData;
    }
  }

  submit(): void {
    if (!this.task.title.trim()) return;
    if (this.editingId) {
      this.saveTask.emit({ id: this.editingId, ...this.task });
    } else {
      this.saveTask.emit(this.task);
    }
    this.reset();
  }

  reset(): void {
    this.task = this.emptyTask();
    this.editingId = null;
    this.cancelEdit.emit();
  }

  private emptyTask(): TaskFormValue {
    return { title: '', category: 'Reciclaje', priority: 'Media', completed: false, points: 10 };
  }
}
