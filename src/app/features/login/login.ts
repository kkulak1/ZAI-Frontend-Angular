import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  imports: [FormsModule],
  selector: 'app-login',
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  username = '';
  password = '';
  error = '';

  submit(): void {
    this.error = '';
    this.auth.login({ username: this.username, password: this.password }).subscribe({
      next: () => void this.router.navigate(['/admin']),
      error: () => {
        this.error = 'Nie udało się zalogować. Sprawdź dane i spróbuj ponownie.';
      },
    });
  }
}
