import { Component, inject } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../../service/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './login-form.component.html',
  styleUrls: ['./login-form.component.css'],
})
export class LoginFormComponent {
  private router = inject(Router);
  private authService = inject(AuthService);

  loginForm: FormGroup;

  constructor() {
    this.loginForm = new FormGroup({
      email: new FormControl('', [
        Validators.required,
        Validators.pattern(/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/),
      ]),
      password: new FormControl('', [Validators.required, Validators.minLength(8)]),
    });
  }

  checkControl(controlName: string, errorName: string): boolean | undefined {
    return (
      this.loginForm.get(controlName)?.hasError(errorName) &&
      this.loginForm.get(controlName)?.touched
    );
  }

  async getDataForm() {
    if (!this.loginForm.valid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    const { email, password } = this.loginForm.value;
    try {
      await this.authService.login(email, password);
      this.routeByRole(this.authService.role());
    } catch (error: any) {
      const msg = error?.error?.error || 'Credenciales incorrectas';
      Swal.fire('Error', msg, 'error');
    }
  }

  private routeByRole(role: string | null) {
    if (role === 'admin')     return this.router.navigate(['/admin-dashboard']);
    if (role === 'moderator') return this.router.navigate(['/mod-dashboard']);
    return this.router.navigate(['/home']);
  }
}

