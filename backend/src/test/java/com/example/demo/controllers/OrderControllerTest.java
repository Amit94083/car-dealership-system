package com.example.demo.controllers;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;

@SpringBootTest
@AutoConfigureMockMvc
public class OrderControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private com.example.demo.repositories.OrderRepository orderRepository;

    @Autowired
    private com.example.demo.repositories.VehicleRepository vehicleRepository;

    @Test
    public void shouldProcessVehiclePurchaseOrderSuccessfully() throws Exception {
        // Step A: Seed a vehicle with 10 units in stock
        String vehicleJson = """
                {
                    "make": "Tesla",
                    "model": "Model 3",
                    "category": "Electric",
                    "price": 45000.0,
                    "quantity": 10
                }
                """;

        String adminToken = com.example.demo.config.JwtUtil.generateToken("admin@dealership.com", "ADMIN");

        MvcResult vehicleResult = mockMvc.perform(post("/api/vehicles")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(vehicleJson))
                .andExpect(status().isCreated())
                .andReturn();

        // Extract the generated ID using text parsing since we know the body structure
        String responseContent = vehicleResult.getResponse().getContentAsString();
        // Grabs the number right after '"id":'
        String vehicleId = responseContent.split("\"id\":")[1].split(",")[0].trim();

        // Step B: Submit a purchase order for 3 units (Red Phase Target)
        String orderJson = String.format("""
                {
                    "vehicleId": %s,
                    "quantity": 3
                }
                """, vehicleId);

        String validUserToken = com.example.demo.config.JwtUtil.generateToken("buyer@example.com");

        mockMvc.perform(post("/api/orders")
                .header("Authorization", "Bearer " + validUserToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(orderJson))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").exists());
    }

    @Test
    public void shouldReturnBadRequestWhenVehicleIsOutOfStock() throws Exception {
        // Step A: Seed a vehicle with a low inventory quantity (only 2 units in stock)
        String scarceVehicleJson = """
                {
                    "make": "Ford",
                    "model": "Mustang",
                    "category": "Sports",
                    "price": 55000.0,
                    "quantity": 2
                }
                """;

        String adminToken = com.example.demo.config.JwtUtil.generateToken("admin@dealership.com", "ADMIN");

        MvcResult vehicleResult = mockMvc.perform(post("/api/vehicles")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(scarceVehicleJson))
                .andExpect(status().isCreated())
                .andReturn();

        String responseContent = vehicleResult.getResponse().getContentAsString();
        String vehicleId = responseContent.split("\"id\":")[1].split(",")[0].trim();

        // Step B: Attempt to buy 5 units when only 2 are available (Red Phase Target)
        String excessiveOrderJson = String.format("""
                {
                    "vehicleId": %s,
                    "quantity": 5
                }
                """, vehicleId);

        String validUserToken = com.example.demo.config.JwtUtil.generateToken("buyer@example.com");

        mockMvc.perform(post("/api/orders")
                .header("Authorization", "Bearer " + validUserToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(excessiveOrderJson))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void shouldReturnBadRequestWhenVehicleDoesNotExist() throws Exception {
        String invalidOrderJson = """
                {
                    "vehicleId": 9999,
                    "quantity": 1
                }
                """;

        String validUserToken = com.example.demo.config.JwtUtil.generateToken("buyer@example.com");

        mockMvc.perform(post("/api/orders")
                .header("Authorization", "Bearer " + validUserToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(invalidOrderJson))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void shouldRejectOrderPlacementWhenJwtTokenIsMissing() throws Exception {
        // Step A: Attempt an order placement payload without headers (Red Phase Target)
        String unauthorizedOrderJson = """
                {
                    "vehicleId": 1,
                    "quantity": 1
                }
                """;

        mockMvc.perform(post("/api/orders")
                .contentType(MediaType.APPLICATION_JSON)
                .content(unauthorizedOrderJson))
                // Once secured, an order without a bearer token header must be blocked with 401 Unauthorized
                .andExpect(status().isUnauthorized());
    }

    @Test
    public void shouldRetrieveOrderHistoryForAuthenticatedUserSuccessfully() throws Exception {
        // Step A: Generate an isolated buyer user context token
        String userEmail = "frequent.buyer@example.com";
        String buyerToken = com.example.demo.config.JwtUtil.generateToken(userEmail, "USER");

        // Step B: Seed an inventory vehicle and attach a matching order under that user
        com.example.demo.entities.Vehicle vehicle = new com.example.demo.entities.Vehicle();
        vehicle.setMake("Audi");
        vehicle.setModel("e-tron");
        vehicle.setCategory("Electric");
        vehicle.setPrice(70000.0);
        vehicle.setQuantity(5);
        vehicle = vehicleRepository.save(vehicle);

        com.example.demo.entities.Order order = new com.example.demo.entities.Order();
        order.setVehicleId(vehicle.getId());
        order.setQuantity(1);
        // Add this line to satisfy the database table schema naming constraint:
        order.setQuantityOrdered(1);
        order.setUserEmail(userEmail); // Associated to our tester sub claim
        orderRepository.save(order);

        // Step C: Execute target request (Red Phase Target)
        mockMvc.perform(get("/api/orders/my-orders")
                .header("Authorization", "Bearer " + buyerToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.length()").value(1))
                .andExpect(jsonPath("$[0].userEmail").value(userEmail));
    }

    @Test
    public void shouldReturnStructuredJsonErrorWhenVehicleIsNotFound() throws Exception {
        String validUserToken = com.example.demo.config.JwtUtil.generateToken("buyer@example.com", "USER");

        String invalidOrderJson = """
                {
                    "vehicleId": 9999,
                    "quantity": 1
                }
                """;

        // Execute and assert against a standardized error layout schema (Red Phase Target)
        mockMvc.perform(post("/api/orders")
                .header("Authorization", "Bearer " + validUserToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(invalidOrderJson))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.timestamp").exists());
    }
}
