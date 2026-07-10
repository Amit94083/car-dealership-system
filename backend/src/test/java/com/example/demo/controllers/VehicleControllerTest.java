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

        mockMvc.perform(post("/api/vehicles")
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

        mockMvc.perform(post("/api/vehicles")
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

        mockMvc.perform(post("/api/vehicles")
                .contentType(MediaType.APPLICATION_JSON)
                .content(suvJson));

        mockMvc.perform(get("/api/vehicles/search")
                .param("category", "SUV")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].make").value("Ford"));
    }
}
