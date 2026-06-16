import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import { RegisterData } from '../../models/user.model';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: './register.component.css'
})
export class RegisterComponent {
  user: RegisterData = { name: '', email: '', password: '' };
  error = '';

  constructor(private authService: AuthService, private router: Router) {}

  register(): void {
    const result = this.authService.register(this.user);
    if (result.ok) {
      this.router.navigate(['/login']);
      return;
    }
    this.error = result.message || 'No se ha podido registrar el usuario.';
  }
}
