package com.example.demo.config;

import com.example.demo.entities.User;
import com.example.demo.entities.Vehicle;
import com.example.demo.repositories.UserRepository;
import com.example.demo.repositories.VehicleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
public class DatabaseSeeder {

    @Bean
    public CommandLineRunner seedData(UserRepository userRepository, VehicleRepository vehicleRepository, PasswordEncoder passwordEncoder) {
        return args -> {
            // Seed a default administrator if the database table is clean
            if (userRepository.findByEmail("admin@dealership.com").isEmpty()) {
                User admin = new User();
                admin.setName("Dealership Admin");
                admin.setEmail("admin@dealership.com");
                admin.setPassword(passwordEncoder.encode("AdminPassword123"));
                admin.setRole("ADMIN");
                userRepository.save(admin);
            }

            // Seed sample inventory showroom vehicles if empty
            if (vehicleRepository.count() == 0) {
                Vehicle tesla = new Vehicle();
                tesla.setMake("Tesla");
                tesla.setModel("Model Y");
                tesla.setCategory("Electric");
                tesla.setPrice(48000.0);
                tesla.setQuantity(8);
                tesla.setImageUrl("/static/uploads/modely.jpg");
                vehicleRepository.save(tesla);

                Vehicle bmw = new Vehicle();
                bmw.setMake("BMW");
                bmw.setModel("M4");
                bmw.setCategory("Sports");
                bmw.setPrice(78000.0);
                bmw.setQuantity(3);
                bmw.setImageUrl("/static/uploads/bmwm4.jpg");
                vehicleRepository.save(bmw);
            }
        };
    }
}
