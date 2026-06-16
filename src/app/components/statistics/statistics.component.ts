import { Component, Input } from '@angular/core';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-statistics',
  standalone: true,
  templateUrl: './statistics.component.html'
})
export class StatisticsComponent {
  @Input() tasks: Task[] = [];

  get total(): number { return this.tasks.length; }
  get completed(): number { return this.tasks.filter(task => task.completed).length; }
  get pending(): number { return this.total - this.completed; }
  get points(): number { return this.tasks.filter(task => task.completed).reduce((sum, task) => sum + task.points, 0); }
  get progress(): number { return this.total ? Math.round((this.completed / this.total) * 100) : 0; }
}
