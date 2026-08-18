package com.carrental.car.repository;

import com.carrental.car.entity.Vehicle;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VehicleRepository extends JpaRepository<Vehicle, Long> {
    List<Vehicle> findByVariantId(Long variantId);
    List<Vehicle> findByVariantIdAndStatus(Long variantId, String status);
}
