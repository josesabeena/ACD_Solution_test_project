
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/shared/auth/auth.service';
@Component({
  selector: 'app-register',
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss']
})
export class RegisterComponent {

  fullName = '';
  email = '';
  password = '';
  confirmPassword = '';

  showPassword = false;
  showConfirmPassword = false;

  errorMessage = '';
  successMessage = '';
  isLoading = false;

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  get passwordsMatch(): boolean {
    return this.password === this.confirmPassword;
  }

  get isFormValid(): boolean {
    return !!this.fullName.trim() &&
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.email) &&
      this.password.length >= 8 &&
      this.confirmPassword.length > 0 &&
      this.passwordsMatch;
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  register(): void {

    this.errorMessage = '';
    this.successMessage = '';

    if (!this.isFormValid) {
      this.errorMessage = 'Please fill all mandatory fields correctly.';
      return;
    }

    this.isLoading = true;

    const data = {
      fullName: this.fullName.trim(),
      email: this.email.trim(),
      password: this.password
    };

    this.authService.register(data).subscribe(
      (response: any) => {
        this.isLoading = false;
        this.successMessage = 'Registration successful!';

        this.fullName = '';
        this.email = '';
        this.password = '';
        this.confirmPassword = '';

        setTimeout(() => {
          this.router.navigate(['/auth/login']);
        }, 1500);
      },
      (error: any) => {
        this.isLoading = false;

        this.errorMessage =
          error.error?.message || 'Registration failed. Please try again.';
      }
    );
  }
}
