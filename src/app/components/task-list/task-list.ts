import { Component, inject } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { TaskItem } from '../task-item/task-item';
import { TaskService } from '../../services/task';
import { CreateTaskDialog } from '../create-task-dialog/create-task-dialog';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [TaskItem, MatButtonModule, MatIconModule],
  templateUrl: './task-list.html',
  styleUrl: './task-list.scss',
})
export class TaskList {
  private taskService = inject(TaskService);
  private dialog = inject(MatDialog);

  protected tasks = this.taskService.tasks;

  onTaskToggle(taskId: number) {
    this.taskService.toggleTask(taskId);
  }

  onTaskDelete(taskId: number) {
    this.taskService.deleteTask(taskId);
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(CreateTaskDialog, {
      backdropClass: 'dialog-backdrop'
    });

    dialogRef.afterClosed().subscribe(result => {
      if (result) {
        this.taskService.addTask({
          id: this.taskService.getNextId(),
          title: result.title,
          description: result.description || '',
          isCompleted: false
        });
      }
    });
  }
}
