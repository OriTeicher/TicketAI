import { Injectable, signal, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Task, CreateTaskDto, UpdateTaskDto, ApiResponse } from '../models/task.model';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private http = inject(HttpClient);
  private apiUrl = `${environment.apiUrl}/tasks`;

  private tasksSignal = signal<Task[]>([]);
  readonly tasks = this.tasksSignal.asReadonly();

  constructor() {
    this.loadTasks();
  }

  loadTasks(): void {
    this.http.get<ApiResponse<Task[]>>(this.apiUrl).subscribe({
      next: (response) => {
        this.tasksSignal.set(response.data);
      },
      error: (error) => {
        console.error('Error loading tasks:', error);
      },
    });
  }

  addTask(dto: CreateTaskDto): void {
    this.http.post<ApiResponse<Task>>(this.apiUrl, dto).subscribe({
      next: (response) => {
        this.tasksSignal.update((tasks) => [...tasks, response.data]);
      },
      error: (error) => {
        console.error('Error creating task:', error);
      },
    });
  }

  updateTask(taskId: number, dto: UpdateTaskDto): void {
    this.http.put<ApiResponse<Task>>(`${this.apiUrl}/${taskId}`, dto).subscribe({
      next: (response) => {
        this.tasksSignal.update((tasks) =>
          tasks.map((task) => (task.id === taskId ? response.data : task))
        );
      },
      error: (error) => {
        console.error('Error updating task:', error);
      },
    });
  }

  deleteTask(taskId: number): void {
    this.http.delete(`${this.apiUrl}/${taskId}`).subscribe({
      next: () => {
        this.tasksSignal.update((tasks) => tasks.filter((task) => task.id !== taskId));
      },
      error: (error) => {
        console.error('Error deleting task:', error);
      },
    });
  }

  toggleTask(taskId: number): void {
    this.http.patch<ApiResponse<Task>>(`${this.apiUrl}/${taskId}/toggle`, {}).subscribe({
      next: (response) => {
        this.tasksSignal.update((tasks) =>
          tasks.map((task) => (task.id === taskId ? response.data : task))
        );
      },
      error: (error) => {
        console.error('Error toggling task:', error);
      },
    });
  }
}
