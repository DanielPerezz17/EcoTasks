import { Component } from "@angular/core";
import { FormsModule } from "@angular/forms";
import { Router, RouterLink } from "@angular/router";
import { NgIf } from "@angular/common";
import { AuthService } from "../../services/auth.service";
import { LoginCredentials } from "../../models/user.model";

@Component({
  selector: "app-login",
  standalone: true,
  imports: [FormsModule, RouterLink, NgIf],
  templateUrl: "./login.component.html",
  styleUrls: ["./login.component.css"],
})
export class LoginComponent {
  credentials: LoginCredentials = { email: "", password: "" };
  error = "";

  constructor(
    private authService: AuthService,
    private router: Router,
  ) {}

  login(): void {
    if (this.authService.login(this.credentials)) {
      this.router.navigate(["/dashboard"]);
      return;
    }
    this.error = "Credenciales incorrectas o usuario no registrado.";
  }
}
