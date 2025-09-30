import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './confirm-dialog.component.html',
  styleUrls: ['./confirm-dialog.component.scss']
})
export class ConfirmDialogComponent {
  @Input() user!: User;
  @Input() acceptText = 'Aceptar';
  @Input() cancelText = 'Cancelar';

  @Output() accept = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();
}
