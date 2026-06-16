import { Component, OnInit } from "@angular/core";
import { AsyncPipe } from "@angular/common";
import { Observable } from "rxjs";
import { map } from "rxjs/operators";
import { Task } from "../../models/task.model";
import { TaskService } from "../../services/task.service";
import { AuthService } from "../../services/auth.service";
import { NavbarComponent } from "../../components/navbar/navbar.component";
import { StatisticsComponent } from "../../components/statistics/statistics.component";

@Component({
  selector: "app-dashboard",
  standalone: true,
  imports: [AsyncPipe, NavbarComponent, StatisticsComponent],
  templateUrl: "./dashboard.component.html",
  styleUrl: "./dashboard.component.css",
})
export class DashboardComponent implements OnInit {
  tasks$!: Observable<Task[]>;

  constructor(
    private taskService: TaskService,
    public authService: AuthService,
  ) {}

  ngOnInit(): void {
    this.tasks$ = this.taskService.tasks$.pipe(
      map(() => {
        if (this.authService.isAdmin()) {
          return this.taskService.getAllTasks();
        }

        return this.taskService.getTasks();
      }),
    );
  }

  getCompletedTasks(tasks: Task[]): Task[] {
    return tasks.filter((task) => task.completed);
  }

  getPendingTasks(tasks: Task[]): Task[] {
    return tasks.filter((task) => !task.completed);
  }

  getTotalPoints(tasks: Task[]): number {
    return tasks
      .filter((task) => task.completed)
      .reduce((total, task) => total + task.points, 0);
  }

  getProgress(tasks: Task[]): number {
    if (!tasks.length) return 0;
    return Math.round(
      (this.getCompletedTasks(tasks).length / tasks.length) * 100,
    );
  }

  getHighPriorityTasks(tasks: Task[]): number {
    return tasks.filter((task) => task.priority === "Alta" && !task.completed)
      .length;
  }

  getCompletedTasksCount(tasks: Task[]): number {
    return tasks.filter((task) => task.completed).length;
  }

  getPendingTasksCount(tasks: Task[]): number {
    return tasks.filter((task) => !task.completed).length;
  }

  getUsersWithTasks(tasks: Task[]): number {
    return new Set(tasks.map((task) => task.userEmail)).size;
  }
}
