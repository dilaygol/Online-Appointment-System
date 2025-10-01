import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  username = '';
  password = '';
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    if (this.authService.login(this.username, this.password)) {
      const currentUser = this.authService.currentUserValue;
      if (currentUser?.role === 'provider') {
        this.router.navigate(['/provider-panel']);
      } else {
        this.router.navigate(['/home']);
      }
    } else {
      this.errorMessage = 'Kullanıcı adı veya şifre hatalı!';
    }
  }
}