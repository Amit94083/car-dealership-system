package com.example.demo.controllers;

import com.example.demo.dto.RegisterRequest;
import com.example.demo.entities.User;
import com.example.demo.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<Map<String, Object>> register(@RequestBody RegisterRequest request) {
        // Business Rule Check: Duplicate validation query
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            return new ResponseEntity<>(HttpStatus.BAD_REQUEST);
        }

        // Map DTO payload elements to database structure and persist
        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(request.getPassword());
        userRepository.save(user);

        Map<String, Object> response = new HashMap<>();
        response.put("token", "mocked-jwt-token-value");

        Map<String, String> userDetails = new HashMap<>();
        userDetails.put("email", user.getEmail());
        userDetails.put("name", user.getName());
        response.put("user", userDetails);

        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }
}
