package com.example.demo.dto;

import com.example.demo.entities.User;

public class AuthResponse {
    private String token;
    private UserDetails user;

    public AuthResponse() {}

    public AuthResponse(User user, String token) {
        this.token = token;
        this.user = new UserDetails(user.getEmail(), user.getName());
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }
    public UserDetails getUser() { return user; }
    public void setUser(UserDetails user) { this.user = user; }

    public static class UserDetails {
        private String email;
        private String name;

        public UserDetails() {}

        public UserDetails(String email, String name) {
            this.email = email;
            this.name = name;
        }

        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getName() { return name; }
        public void setName(String name) { this.name = name; }
    }
}
