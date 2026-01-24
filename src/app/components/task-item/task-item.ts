import { Component, input, output } from '@angular/core';
import { Task } from '../../models/task.model';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-task-item',
  imports: [MatIconModule],
  standalone: true,
  templateUrl: './task-item.html',
  styleUrl: './task-item.scss',
})
export class TaskItem {
  task = input.required<Task>();

  taskToggled = output<number>();
  taskDeleted = output<number>();
  taskEdited = output<Task>();

  onToggleTask() {
    this.taskToggled.emit(this.task().id);
  }

  onRemoveTask(event: MouseEvent) {
    event.stopPropagation();
    this.taskDeleted.emit(this.task().id);
  }

  onEditTask(event: MouseEvent) {
    event.stopPropagation();
    this.taskEdited.emit(this.task());
  }
}
