import { Component, OnInit } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { Task } from '../../models/task.model';
import { TaskService } from '../../services/task.service';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { TaskFormComponent, TaskSaveValue } from '../../components/task-form/task-form.component';
import { TaskFilter, TaskFilterComponent } from '../../components/task-filter/task-filter.component';
import { TaskListComponent } from '../../components/task-list/task-list.component';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [AsyncPipe, NavbarComponent, TaskFormComponent, TaskFilterComponent, TaskListComponent],
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.css'
})
export class TasksComponent implements OnInit {
  filteredTasks$!: Observable<Task[]>;
  selectedTask: Task | null = null;
  filter: TaskFilter = { status: 'Todas', category: 'Todas' };

  constructor(private taskService: TaskService) {}

  ngOnInit(): void {
    this.applyFilter();
  }

  onSaveTask(task: TaskSaveValue): void {
    if ('id' in task) this.taskService.updateTask(task);
    else this.taskService.addTask(task);
    this.selectedTask = null;
  }

  edit(task: Task): void { this.selectedTask = { ...task }; }
  delete(id: number): void { this.taskService.deleteTask(id); }
  toggle(id: number): void { this.taskService.toggleCompleted(id); }

  onFilterChange(filter: TaskFilter): void {
    this.filter = filter;
    this.applyFilter();
  }

  private applyFilter(): void {
    this.filteredTasks$ = this.taskService.tasks$.pipe(
      map(() => this.taskService.getTasks().filter(task => {
        const matchStatus = this.filter.status === 'Todas' ||
          (this.filter.status === 'Completadas' && task.completed) ||
          (this.filter.status === 'Pendientes' && !task.completed);
        const matchCategory = this.filter.category === 'Todas' || task.category === this.filter.category;
        return matchStatus && matchCategory;
      }))
    );
  }
}
