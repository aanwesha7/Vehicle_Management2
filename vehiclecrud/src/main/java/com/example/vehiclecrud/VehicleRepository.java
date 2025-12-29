package com.example.vehiclecrud;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    // You can add custom query methods here if needed
    // For example: List<Vehicle> findByOwnerName(String ownerName);
}