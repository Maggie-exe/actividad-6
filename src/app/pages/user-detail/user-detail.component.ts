import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { UserService } from '../../services/user.service';
import { User } from '../../models/user.model';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-user-detail',
  standalone: true,
  imports: [CommonModule, RouterModule, ConfirmDialogComponent],
  templateUrl: './user-detail.component.html',
  styleUrls: ['./user-detail.component.scss']
})
export class UserDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private userSvc = inject(UserService);

  user?: User;
  loading = false;
  error: string | null = null;
    showConfirm = false;

private routeId!: string;

ngOnInit(): void {
  const idParam = this.route.snapshot.paramMap.get('id');
  if (!idParam) { this.error = 'ID no válido'; return; }
  this.routeId = idParam;
  this.load(this.routeId);
}

load(id: string) {
  this.loading = true;
  this.error = null;
  this.userSvc.getUserById(id).subscribe({
    next: (u) => { this.user = u; this.loading = false; },
    error: () => { this.error = 'No se pudo cargar el usuario.'; this.loading = false; }
  });
}

confirmDelete() {
  if (!this.user?._id) { this.showConfirm = false; return; }

  this.userSvc.deleteUser(this.user._id).subscribe({
    next: (resp: any) => {
      if (resp?.error) {
        alert(resp.error);
        this.showConfirm = false;
        return;
      }
      this.router.navigate(['/home']);
    },
    error: () => {
      alert('No se pudo eliminar.');
      this.showConfirm = false;
    }
  });
}

onDeleteAsk() { this.showConfirm = true; }
  cancelDelete() { this.showConfirm = false; }
  goBack()  { this.router.navigate(['/home']); }
  goEdit()  { if (this.user) this.router.navigate(['/updateuser', this.user._id]); }
}
