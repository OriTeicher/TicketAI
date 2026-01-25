import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-create-task-dialog',
  standalone: true,
  imports: [
    ReactiveFormsModule
  ],
  templateUrl: './create-task-dialog.html',
  styleUrl: './create-task-dialog.scss',
})
export class CreateTaskDialog {
  private fb = inject(FormBuilder);
  private dialogRef = inject(MatDialogRef<CreateTaskDialog>);
  protected data = inject<Task | null>(MAT_DIALOG_DATA, { optional: true });

  protected isEditMode = !!this.data;

  taskForm = this.fb.group({
    title: [this.data?.title || '', Validators.required],
    description: [this.data?.description || '']
  });

  onSubmit() {
    if (this.taskForm.valid) {
      this.dialogRef.close(this.taskForm.value);
    }
  }

  onCancel() {
    this.dialogRef.close();
  }
}
