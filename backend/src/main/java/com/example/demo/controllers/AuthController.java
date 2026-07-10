package com.example.demo.controllers;

import com.example.demo.dto.RegisterRequest;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody RegisterRequest request) {
        Map<String, Object> response = new HashMap<>();
        response.put("token", "mocked-jwt-token-value");

        Map<String, String> user = new HashMap<>();
        user.put("email", request.getEmail());
        user.put("name", request.getName());
        response.put("user", user);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }
}
