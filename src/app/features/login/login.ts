import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ProblemDetails } from '../../core/models/iot.models';

interface LoginForm {
  username: FormControl<string>;
  password: FormControl<string>;
}

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class LoginComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly form = new FormGroup<LoginForm>({
    username: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
    password: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required],
    }),
  });

  error = '';

  submit(): void {
    this.error = '';
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const credentials = this.form.getRawValue();
    this.auth.login(credentials).subscribe({
      next: () => void this.router.navigate(['/admin']),
      error: (error: HttpErrorResponse) => {
        this.error = this.problemMessage(error);
      },
    });
  }

  private problemMessage(error: HttpErrorResponse): string {
    const problem = error.error as ProblemDetails | undefined;
    if (problem && typeof problem === 'object') {
      return problem.detail || problem.title || 'Nie udało się zalogować.';
    }

    return 'Nie udało się zalogować. Spróbuj ponownie.';
  }
}
