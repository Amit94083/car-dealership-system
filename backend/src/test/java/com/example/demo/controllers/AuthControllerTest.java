package com.example.demo.controllers;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class AuthControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private com.example.demo.repositories.UserRepository userRepository;

    @Test
    public void shouldRegisterNewUserSuccessfully() throws Exception {
        String userJson = """
                {
                    "name": "John Doe",
                    "email": "john@example.com",
                    "password": "SecurePassword123"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(userJson))
                // This will fail with a 401 or 404, which is our true RED phase goal!
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.token").value(org.hamcrest.Matchers.matchesPattern("^[A-Za-z0-9-_=]+\\.[A-Za-z0-9-_=]+\\.[A-Za-z0-9-_=]+$")));

        // Fetch the saved user from the database to check encryption (Red Phase Target)
        com.example.demo.entities.User savedUser = userRepository.findByEmail("john@example.com").orElseThrow();
        org.junit.jupiter.api.Assertions.assertNotEquals("SecurePassword123", savedUser.getPassword());
        org.junit.jupiter.api.Assertions.assertTrue(savedUser.getPassword().startsWith("$2a$"));
    }

    @Test
    public void shouldReturnBadRequestWhenEmailIsAlreadyRegistered() throws Exception {
        String duplicateUserJson = """
                {
                    "name": "Alice Smith",
                    "email": "alice@example.com",
                    "password": "Password123"
                }
                """;

        // First registration attempt (Should pass)
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(duplicateUserJson));

        // Second registration attempt with identical email (Should fail - Red Phase)
        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(duplicateUserJson))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void shouldAuthenticateExistingUserSuccessfully() throws Exception {
        // Step A: Seed a user directly into the system for login lookup
        String registrationJson = """
                {
                    "name": "Bob Jones",
                    "email": "bob@example.com",
                    "password": "SecretPassword789"
                }
                """;

        mockMvc.perform(post("/api/auth/register")
                .contentType(MediaType.APPLICATION_JSON)
                .content(registrationJson));

        // Step B: Attempt credentials verification check (Red Phase Target)
        String loginJson = """
                {
                    "email": "bob@example.com",
                    "password": "SecretPassword789"
                }
                """;

        mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(loginJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value(org.hamcrest.Matchers.matchesPattern("^[A-Za-z0-9-_=]+\\.[A-Za-z0-9-_=]+\\.[A-Za-z0-9-_=]+$")));
    }
}