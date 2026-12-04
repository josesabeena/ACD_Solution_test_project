
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/shared/auth/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html'
})
export class LoginComponent {

  email: string = '';
  password: string = '';
  errorMessage: string = '';

  constructor(
    private auth: AuthService,
    private router: Router
  ) { }

  login() {

    if (!this.email || !this.password) {
      this.errorMessage = 'Email and password are required.';
      return;
    }

    const data = {
      email: this.email.trim(),
      password: this.password
    };

    this.errorMessage = '';

    this.auth.login(data).subscribe({
      next: (res: any) => {

        this.auth.saveSession(res.token);

        localStorage.setItem('userName', res.user?.fullName || 'Admin');

        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.errorMessage =
          err.error?.message || 'Invalid email or password.';
      }
    });
  }
}
