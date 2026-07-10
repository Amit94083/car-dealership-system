package com.example.demo.repositories;

import com.example.demo.entities.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    List<Vehicle> findByCategoryIgnoreCase(String category);
    List<Vehicle> findByMakeIgnoreCase(String make);
    List<Vehicle> findByModelIgnoreCase(String model);
    List<Vehicle> findByPriceBetween(Double minPrice, Double maxPrice);
}
