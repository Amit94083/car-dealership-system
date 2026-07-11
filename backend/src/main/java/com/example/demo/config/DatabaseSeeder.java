package com.example.demo.config;

import com.example.demo.entities.User;
import com.example.demo.entities.Vehicle;
import com.example.demo.repositories.UserRepository;
import com.example.demo.repositories.VehicleRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final VehicleRepository vehicleRepository;
    private final PasswordEncoder passwordEncoder;

    public DatabaseSeeder(UserRepository userRepository, VehicleRepository vehicleRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.vehicleRepository = vehicleRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        // Seed default users if the database user table is clean
        if (userRepository.count() == 0) {
            User buyer = new User();
            buyer.setName("Test Buyer");
            buyer.setEmail("buyer@example.com");
            // Hash the password so Spring Security can verify it properly!
            buyer.setPassword(passwordEncoder.encode("password"));
            buyer.setRole("USER");
            userRepository.save(buyer);

            User admin = new User();
            admin.setName("System Admin");
            admin.setEmail("admin@dealership.com");
            admin.setPassword(passwordEncoder.encode("password")); // Hashed key sequence
            admin.setRole("ADMIN"); // Setting the core privilege flag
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
    }
}
