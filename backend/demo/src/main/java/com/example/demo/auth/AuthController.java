package com.example.demo.auth;

import com.example.demo.auth.dto.AuthDtos.AuthResponse;
import com.example.demo.auth.dto.AuthDtos.LoginRequest;
import com.example.demo.auth.dto.AuthDtos.SignupRequest;
import com.example.demo.security.jwt.JwtUtil;
import com.example.demo.user.User;
import com.example.demo.user.UserRepository;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/auth")
public class AuthController {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final AuthenticationManager authenticationManager;
	private final JwtUtil jwtUtil;

	public AuthController(UserRepository userRepository, PasswordEncoder passwordEncoder, AuthenticationManager authenticationManager, JwtUtil jwtUtil) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.authenticationManager = authenticationManager;
		this.jwtUtil = jwtUtil;
	}

	@PostMapping("/signup")
	public ResponseEntity<?> signup(@Valid @RequestBody SignupRequest request) {
		if (userRepository.existsByUsername(request.username)) {
			return ResponseEntity.badRequest().body("Username already taken");
		}
		if (userRepository.existsByEmail(request.email)) {
			return ResponseEntity.badRequest().body("Email already in use");
		}
		User user = new User();
		user.setUsername(request.username);
		user.setEmail(request.email);
		user.setPassword(passwordEncoder.encode(request.password));
		user.setRole(request.role);
		userRepository.save(user);
		return ResponseEntity.ok("User registered successfully");
	}

	@PostMapping("/login")
	public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
		Authentication authentication = authenticationManager.authenticate(
				new UsernamePasswordAuthenticationToken(request.username, request.password)
		);
		String token = jwtUtil.generateToken(authentication.getName());
		User user = userRepository.findByUsername(authentication.getName()).orElseThrow();
		return ResponseEntity.ok(new AuthResponse(token, user.getUsername(), user.getRole()));
	}
}


