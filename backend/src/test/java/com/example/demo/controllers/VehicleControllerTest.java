package com.example.demo.controllers;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class VehicleControllerTest {

    @Autowired
    private MockMvc mockMvc;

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
                // This will fail with a 404 since the route doesn't exist yet!
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists())
                .andExpect(jsonPath("$.make").value("Toyota"));
    }

    @Test
    public void shouldReturnListOfAvailableVehiclesSuccessfully() throws Exception {
        // Step A: Pre-seed a vehicle record into the database environment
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

        // Step B: Attempt to retrieve the vehicle array (Red Phase Target)
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/vehicles")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].make").value("Honda"));
    }

    @Test
    public void shouldFilterVehiclesByCriteriaSuccessfully() throws Exception {
        // Step A: Pre-seed varied vehicle records to evaluate accurate filtering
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

        // Step B: Target search endpoint focusing on Category (Red Phase Target)
        mockMvc.perform(org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get("/api/vehicles/search")
                .param("category", "SUV")
                .contentType(MediaType.APPLICATION_JSON))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$[0].make").value("Ford"));
    }
}
