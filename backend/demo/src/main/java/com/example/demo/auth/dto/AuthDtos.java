package com.example.demo.auth.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class AuthDtos {

	public static class SignupRequest {
		@NotBlank
		@Size(min = 3, max = 50)
		public String username;

		@NotBlank
		@Email
		public String email;

		@NotBlank
		@Size(min = 6, max = 100)
		public String password;

		@NotBlank
		public String role;
	}

	public static class LoginRequest {
		@NotBlank
		public String username;

		@NotBlank
		public String password;
	}

	public static class AuthResponse {
		public String token;
		public String username;
		public String role;

		public AuthResponse(String token, String username, String role) {
			this.token = token;
			this.username = username;
			this.role = role;
		}
	}
}


