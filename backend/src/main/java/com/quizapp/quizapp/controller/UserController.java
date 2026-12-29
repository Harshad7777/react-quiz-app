package com.quizapp.quizapp.controller;

import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.quizapp.quizapp.dto.LoginRequest;
import com.quizapp.quizapp.dto.LoginResponse;
import com.quizapp.quizapp.dto.RegisterRequest;
import com.quizapp.quizapp.dto.UserResponse;
import com.quizapp.quizapp.service.UserService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;

    // CHECK IF SINGLE ADMIN ACCOUNT ALREADY EXISTS
    @GetMapping("/admin-exists")
    public ResponseEntity<Map<String, Boolean>> adminExists() {
        return ResponseEntity.ok(Map.of("adminExists", userService.adminExists()));
    }

    // REGISTER
    @PostMapping("/register")
    public ResponseEntity<UserResponse> registerUser(@RequestBody RegisterRequest request) {
        UserResponse response = userService.registerUser(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    // LOGIN
    @PostMapping("/login")
    public ResponseEntity<LoginResponse> loginUser(@RequestBody LoginRequest request) {
        LoginResponse response = userService.loginUser(request);
        return ResponseEntity.ok(response);
    }
}
