import { Component, OnInit, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterModule, ActivatedRoute } from '@angular/router';
import { NgIf } from '@angular/common';
import { UserService } from '../../services/user.service';
import { CreateUserPayload, UpdateUserPayload, User } from '../../models/user.model';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterModule, NgIf],
  templateUrl: './user-form.component.html',
  styleUrls: ['./user-form.component.scss']
})
export class UserFormComponent implements OnInit {
  private fb      = inject(FormBuilder);
  private userSvc = inject(UserService);
  private router  = inject(Router);
  private route   = inject(ActivatedRoute);
  apiSuccess: User | null = null;
  isEdit   = false;
  recordId!: string;
  loading  = false;
  apiError: string | null = null;

  form = this.fb.group({
    first_name: ['', [Validators.required, Validators.minLength(2)]],
    last_name:  ['', [Validators.required, Validators.minLength(2)]],
    email:      ['', [Validators.required, Validators.email]],
    image:      ['', [Validators.required, Validators.pattern(/^https?:\/\/.+/i)]],
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    this.isEdit = !!idParam;

    if (this.isEdit && idParam) {
      this.recordId = idParam;
      this.loadForEdit(this.recordId);
    }
  }

  get title(): string       { return this.isEdit ? 'ACTUALIZAR USUARIO' : 'NUEVO USUARIO'; }
  get submitLabel(): string { return this.isEdit ? 'Actualizar'          : 'Guardar'; }

  private loadForEdit(id: string) {
    this.loading = true;
    this.apiError = null;

    this.userSvc.getUserById(id).subscribe({
      next: (u: User) => {
        this.form.patchValue({
          first_name: u.first_name,
          last_name:  u.last_name,
          email:      u.email,
          image:      u.image
        });
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.apiError = 'No se pudo cargar el usuario.';
      }
    });
  }

  submit(): void {
    this.apiError = null;
    this.apiSuccess = null;

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const f = this.form.getRawValue();
    const username = (f.email ?? '').split('@')[0];

    this.loading = true;

    if (!this.isEdit) {
      const payload: CreateUserPayload = {
        first_name: f.first_name!,
        last_name:  f.last_name!,
        email:      f.email!,
        image:      f.image!,
        username
      };

    this.userSvc.createUser(payload).subscribe({
      next: (user) => {
        this.loading = false;
        this.apiSuccess = user;

        setTimeout(() => {
          this.apiSuccess = null;
          this.router.navigate(['/home']);
        }, 3000);
      },
      error: () => {
        this.loading = false;
        this.apiError = 'No se pudo crear el usuario.';
      }
    });
  }
  else {
      const payload: UpdateUserPayload = {
        first_name: f.first_name!,
        last_name:  f.last_name!,
        email:      f.email!,
        image:      f.image!,
        username
      };

      this.userSvc.updateUser(this.recordId, payload).subscribe({
        next: (resp: any) => {
          this.loading = false;

          if (resp?.error) {
            this.apiError = resp.error;
            return;
          }

          this.apiSuccess = resp as User;
          setTimeout(() => {
            this.apiSuccess = null;
            this.router.navigate(['/home']);
          }, 3000);
        },
        error: (err) => {
          this.loading = false;
          this.apiError = err?.error?.error || 'No se pudo actualizar el usuario.';
        }
      });
    }
  }

  isInvalid(ctrl: string): boolean {
    const c = this.form.get(ctrl);
    return !!c && c.invalid && (c.dirty || c.touched);
  }
}
