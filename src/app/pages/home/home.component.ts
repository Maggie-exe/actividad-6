import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router,RouterModule } from '@angular/router';
import { UserService } from '../../services/user.service';
import { User, UsersPage, UsersListResponse } from '../../models/user.model';
import { UserCardComponent } from '../../shared/user-card/user-card.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog/confirm-dialog.component';
import { finalize } from 'rxjs/operators';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, UserCardComponent, ConfirmDialogComponent],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent implements OnInit {
  private userSvc = inject(UserService);
private router = inject(Router);
  loading = false;
  error: string | null = null;
  success: string | null = null;

  page = 1;
  totalPages = 1;
  users: User[] = [];

  ngOnInit(): void { this.load(1); }

  load(page: number): void {
    this.loading = true;
    this.error = null;

    this.userSvc.getUsers(page).subscribe({
      next: (resp) => {
        if (Array.isArray(resp)) {
          this.users = resp;
          this.page = 1;
          this.totalPages = this.users.length > 0 ? 1 : 1;
        } else {
          const anyResp = resp as any;
          const list: User[] = Array.isArray(anyResp.data) ? anyResp.data
                              : Array.isArray(anyResp.results) ? anyResp.results
                              : [];
          this.users = list;

          if (this.users.length === 0) {
            this.page = 1;
            this.totalPages = 1;
          } else {
            let tp = 1;
            if (typeof anyResp.total_pages === 'number' && anyResp.total_pages > 0) {
              tp = anyResp.total_pages;
            } else if (typeof anyResp.total === 'number' && typeof anyResp.per_page === 'number') {
              tp = Math.ceil(anyResp.total / anyResp.per_page);
            }
            this.totalPages = Math.max(1, tp);
            this.page = Math.min(Math.max(1, Number(anyResp.page) || 1), this.totalPages);
          }
        }

        this.loading = false;
      },
      error: _ => {
        this.error = 'No se pudo cargar el listado.';
        this.users = [];
        this.page = 1;
        this.totalPages = 1;
        this.loading = false;
      }
    });
  }

  pagesArray(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

showConfirm = false;
toDelete: User | null = null;

onDelete(user: User) {
  this.toDelete = user;
  this.showConfirm = true;
}

cancelDelete() {
  this.showConfirm = false;
  this.toDelete = null;
}

confirmDelete() {
  if (!this.toDelete) return;

  this.loading = true;
  this.error = null;
  this.success = null;

  const id = this.toDelete._id;

  this.userSvc.deleteUser(id)
    .pipe(
      finalize(() => {
        this.loading = false;
        this.showConfirm = false;
        this.toDelete = null;
      })
    )
    .subscribe({
      next: (res: any) => {
        if (res?.error) {
          this.error = res.error;
          return;
        }

        this.success = `El usuario ${res.first_name} con id ${res.id} ha sido eliminado`;
        this.users = this.users.filter(u => u.id !== res.id);
      },
      error: (err) => {
        this.error = err?.error?.error || 'No se pudo eliminar el usuario.';
      }
    });
}

    onUpdate(id: string) {
  this.router.navigate(['/updateuser', id]);
}
}
