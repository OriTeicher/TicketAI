import { Component } from '@angular/core';

@Component({
  selector: 'app-task-item',
  imports: [],
  standalone: true,
  templateUrl: './task-item.html',
  styleUrl: './task-item.scss',
})
export class TaskItem {
  title: string = 'task item component';
}
