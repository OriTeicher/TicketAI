import { Injectable, signal } from '@angular/core';
import { Task } from '../models/task.model';
import { MOCK_TASKS } from '../data/mock-tasks';

@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private tasksSignal = signal<Task[]>(MOCK_TASKS);

  readonly tasks = this.tasksSignal.asReadonly();

  toggleTask(taskId: number): void {
    this.tasksSignal.update(tasks =>
      tasks.map(task =>
        task.id === taskId
          ? { ...task, isCompleted: !task.isCompleted }
          : task
      )
    );
  }

  addTask(task: Task): void {
    this.tasksSignal.update(tasks => [...tasks, task]);
  }

  deleteTask(taskId: number): void {
    this.tasksSignal.update(tasks =>
      tasks.filter(task => task.id !== taskId)
    );
  }

  getNextId(): number {
    const currentTasks = this.tasksSignal();
    return currentTasks.length > 0
      ? Math.max(...currentTasks.map(t => t.id)) + 1
      : 1;
  }
}
