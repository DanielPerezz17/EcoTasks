import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { Task } from '../models/task.model';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private readonly storageKey = 'eco_tasks';
  private readonly tasksSubject = new BehaviorSubject<Task[]>(this.loadTasks());
  tasks$: Observable<Task[]> = this.tasksSubject.asObservable();

  constructor(private authService: AuthService) {}

  private loadTasks(): Task[] {
    const data = localStorage.getItem(this.storageKey);
    if (data) return this.normalizeTasks(JSON.parse(data));

    return [
      { id: 1, userEmail: 'usuario@ecotasks.com', title: 'Reciclar papel y cartón', category: 'Reciclaje', priority: 'Media', completed: false, points: 10 },
      { id: 2, userEmail: 'usuario@ecotasks.com', title: 'Plantar una especie autóctona', category: 'Biodiversidad', priority: 'Alta', completed: true, points: 25 },
      { id: 3, userEmail: 'admin@ecotasks.com', title: 'Revisar consumo energético', category: 'Energía', priority: 'Alta', completed: true, points: 30 }
    ];
  }

  private normalizeTasks(tasks: Partial<Task>[]): Task[] {
    const currentEmail = localStorage.getItem('eco_last_task_owner') || 'usuario@ecotasks.com';
    const normalized = tasks.map(task => ({
      id: Number(task.id),
      userEmail: task.userEmail || currentEmail,
      title: task.title || '',
      category: task.category || 'Reciclaje',
      priority: task.priority || 'Media',
      completed: !!task.completed,
      points: Number(task.points || 0)
    })) as Task[];

    localStorage.setItem(this.storageKey, JSON.stringify(normalized));
    return normalized;
  }

  private save(tasks: Task[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(tasks));
    this.tasksSubject.next(tasks);
  }

  getAllTasks(): Task[] {
    return this.tasksSubject.value;
  }

  getTasks(): Task[] {
    const currentUser = this.authService.getCurrentUser();
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return this.getAllTasks();
    return this.getAllTasks().filter(task => task.userEmail === currentUser.email);
  }

  addTask(task: Omit<Task, 'id' | 'userEmail'>): void {
    const tasks = this.getAllTasks();
    const currentUser = this.authService.getCurrentUser();
    const id = tasks.length ? Math.max(...tasks.map(t => t.id)) + 1 : 1;
    const userEmail = currentUser?.email || 'usuario@ecotasks.com';
    this.save([...tasks, { id, userEmail, ...task }]);
  }

  updateTask(task: Partial<Task> & { id: number }): void {
    this.save(this.getAllTasks().map(t => t.id === task.id ? { ...t, ...task } : t));
  }

  deleteTask(id: number): void {
    this.save(this.getAllTasks().filter(task => task.id !== id));
  }

  toggleCompleted(id: number): void {
    this.save(this.getAllTasks().map(task => task.id === id ? { ...task, completed: !task.completed } : task));
  }
}
