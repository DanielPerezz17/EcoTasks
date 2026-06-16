import { Component, EventEmitter, Output } from '@angular/core';
import { FormsModule } from '@angular/forms';

export interface TaskFilter {
  status: 'Todas' | 'Completadas' | 'Pendientes';
  category: string;
}

@Component({
  selector: 'app-task-filter',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './task-filter.component.html'
})
export class TaskFilterComponent {
  @Output() filterChange = new EventEmitter<TaskFilter>();

  filter: TaskFilter = { status: 'Todas', category: 'Todas' };
  categories = ['Todas', 'Reciclaje', 'Agua', 'Energía', 'Biodiversidad', 'Movilidad'];

  emitFilter(): void {
    this.filterChange.emit({ ...this.filter });
  }
}
