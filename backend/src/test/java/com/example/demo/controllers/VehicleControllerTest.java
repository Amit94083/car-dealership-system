package com.example.demo.controllers;

import com.example.demo.repositories.VehicleRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class VehicleControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private VehicleRepository vehicleRepository;

    @BeforeEach
    public void setUp() {
        vehicleRepository.deleteAll(); // Form isolates the test database state completely
    }

    @Test
    public void shouldCreateNewVehicleSuccessfully() throws Exception {
        String vehicleJson = """
                {
                    "make": "Toyota",
                    "model": "Camry",
                    "category": "Sedan",
                    "price": 20000.0,
                    "quantity": 5
                }
                """;

        String adminToken = com.example.demo.config.JwtUtil.generateToken("admin@dealership.com", "ADMIN");

        mockMvc.perform(post("/api/vehicles")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(vehicleJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.make").value("Toyota"));
    }

    @Test
    public void shouldReturnListOfAvailableVehiclesSuccessfully() throws Exception {
        String newVehicleJson = """
                {
                    "make": "Honda",
                    "model": "Civic",
                    "category": "Sedan",
                    "price": 24000.0,
                    "quantity": 3
                }
                """;

        String adminToken = com.example.demo.config.JwtUtil.generateToken("admin@dealership.com", "ADMIN");

        mockMvc.perform(post("/api/vehicles")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(newVehicleJson));

        mockMvc.perform(get("/api/vehicles")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].make").value("Honda"));
    }

    @Test
    public void shouldFilterVehiclesByCriteriaSuccessfully() throws Exception {
        String suvJson = """
                {
                    "make": "Ford",
                    "model": "Explorer",
                    "category": "SUV",
                    "price": 40000.0,
                    "quantity": 2
                }
                """;

        String adminToken = com.example.demo.config.JwtUtil.generateToken("admin@dealership.com", "ADMIN");

        mockMvc.perform(post("/api/vehicles")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(suvJson));

        mockMvc.perform(get("/api/vehicles/search")
                .param("category", "SUV")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].make").value("Ford"));
    }

    @Test
    public void shouldRejectVehicleCreationWhenUserIsNotAdmin() throws Exception {
        // Step A: Generate a valid user token, but with a standard "USER" context profile
        String standardUserToken = com.example.demo.config.JwtUtil.generateToken("regular@example.com");

        String newVehicleJson = """
                {
                    "make": "Hyundai",
                    "model": "Elantra",
                    "category": "Sedan",
                    "price": 22000.0,
                    "quantity": 4
                }
                """;

        // Step B: Attempt vehicle creation (Red Phase Target)
        mockMvc.perform(post("/api/vehicles")
                .header("Authorization", "Bearer " + standardUserToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(newVehicleJson))
                // We expect a 403 Forbidden status because regular users lack admin rights
                .andExpect(status().isForbidden());
    }

    @Test
    public void shouldUploadVehicleImageSuccessfullyByAdmin() throws Exception {
        // Step A: Seed a vehicle to attach the image to
        String adminToken = com.example.demo.config.JwtUtil.generateToken("admin@dealership.com", "ADMIN");

        com.example.demo.entities.Vehicle vehicle = new com.example.demo.entities.Vehicle();
        vehicle.setMake("Chevrolet");
        vehicle.setModel("Corvette");
        vehicle.setCategory("Sports");
        vehicle.setPrice(80000.0);
        vehicle.setQuantity(1);
        vehicle = vehicleRepository.save(vehicle);

        // Step B: Create a mock multipart file payload
        org.springframework.mock.web.MockMultipartFile mockFile =
                new org.springframework.mock.web.MockMultipartFile(
                        "file",
                        "corvette.jpg",
                        org.springframework.http.MediaType.IMAGE_JPEG_VALUE,
                        "test-image-binary-content".getBytes()
                );

        // Step C: Execute multipart request (Red Phase Target)
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart("/api/vehicles/" + vehicle.getId() + "/image")
                .file(mockFile)
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isOk());
    }

    @Test
    public void shouldUpdateVehicleDetailsSuccessfullyByAdmin() throws Exception {
        // Step A: Seed a vehicle to modify
        String adminToken = com.example.demo.config.JwtUtil.generateToken("admin@dealership.com", "ADMIN");

        com.example.demo.entities.Vehicle vehicle = new com.example.demo.entities.Vehicle();
        vehicle.setMake("Tesla");
        vehicle.setModel("Model 3");
        vehicle.setCategory("Electric");
        vehicle.setPrice(45000.0);
        vehicle.setQuantity(10);
        vehicle = vehicleRepository.save(vehicle);

        // Step B: Create the update payload (modifying price and quantity)
        String updateVehicleJson = """
                {
                    "make": "Tesla",
                    "model": "Model 3",
                    "category": "Electric",
                    "price": 42000.0,
                    "quantity": 8
                }
                """;

        // Step C: Execute PUT request (Red Phase Target)
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put("/api/vehicles/" + vehicle.getId())
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(updateVehicleJson))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.price").value(42000.0))
                .andExpect(jsonPath("$.quantity").value(8));
    }

    @Test
    public void shouldDeleteVehicleSuccessfullyByAdmin() throws Exception {
        // Step A: Seed a vehicle to be deleted
        String adminToken = com.example.demo.config.JwtUtil.generateToken("admin@dealership.com", "ADMIN");

        com.example.demo.entities.Vehicle vehicle = new com.example.demo.entities.Vehicle();
        vehicle.setMake("Ford");
        vehicle.setModel("Mustang");
        vehicle.setCategory("Sports");
        vehicle.setPrice(35000.0);
        vehicle.setQuantity(2);
        vehicle = vehicleRepository.save(vehicle);

        // Step B: Execute the DELETE request (Red Phase Target)
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete("/api/vehicles/" + vehicle.getId())
                .header("Authorization", "Bearer " + adminToken))
                .andExpect(status().isNoContent());

        // Step C: Verify it is truly gone from the database
        org.junit.jupiter.api.Assertions.assertTrue(vehicleRepository.findById(vehicle.getId()).isEmpty());
    }
}
