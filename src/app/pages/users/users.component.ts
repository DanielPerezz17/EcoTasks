import { Component } from '@angular/core';
import { NavbarComponent } from '../../components/navbar/navbar.component';
import { AuthService } from '../../services/auth.service';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task.model';
import { User } from '../../models/user.model';

interface UserSummary {
  user: User;
  totalPoints: number;
  completedTasks: Task[];
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [NavbarComponent],
  templateUrl: './users.component.html',
  styleUrl: './users.component.css'
})
export class UsersComponent {
  summaries: UserSummary[] = [];

  constructor(private authService: AuthService, private taskService: TaskService) {
    this.loadSummaries();
  }

  private loadSummaries(): void {
    const users = this.authService.getUsers();
    const tasks = this.taskService.getAllTasks();

    this.summaries = users.map(user => {
      const completedTasks = tasks.filter(task => task.userEmail === user.email && task.completed);
      const totalPoints = completedTasks.reduce((sum, task) => sum + task.points, 0);

      return { user, completedTasks, totalPoints };
    });
  }
}
