package com.carrental.car.controller;

import com.carrental.car.entity.Company;
import com.carrental.car.entity.Variant;
import com.carrental.car.entity.Vehicle;
import com.carrental.car.repository.CompanyRepository;
import com.carrental.car.repository.VariantRepository;
import com.carrental.car.repository.VehicleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/car")
@CrossOrigin(origins = "*")
public class CarController {

    @Autowired
    private CompanyRepository companyRepository;

    @Autowired
    private VariantRepository variantRepository;

    @Autowired
    private VehicleRepository vehicleRepository;

    // Company endpoints
    @PostMapping("/company/add")
    public ResponseEntity<?> addCompany(@RequestBody Company company) {
        Map<String, Object> response = new HashMap<>();
        try {
            Company saved = companyRepository.save(company);
            response.put("success", true);
            response.put("message", "Company added successfully!");
            response.put("company", saved);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to add company: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/company/all")
    public ResponseEntity<List<Company>> getAllCompanies() {
        return ResponseEntity.ok(companyRepository.findAll());
    }

    // Variant endpoints
    @PostMapping("/variant/add")
    public ResponseEntity<?> addVariant(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        try {
            Long companyId = Long.parseLong(request.get("companyId").toString());
            Optional<Company> optionalCompany = companyRepository.findById(companyId);
            if (optionalCompany.isEmpty()) {
                response.put("success", false);
                response.put("message", "Company not found!");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            Variant variant = new Variant();
            variant.setName(request.get("name").toString());
            variant.setCompany(optionalCompany.get());
            variant.setDescription(request.get("description").toString());
            variant.setFuelType(request.get("fuelType").toString());
            variant.setSeatCapacity(Integer.parseInt(request.get("seatCapacity").toString()));
            variant.setModel(request.get("model").toString());
            variant.setYear(Integer.parseInt(request.get("year").toString()));
            variant.setIsAc(request.get("isAc").toString());
            variant.setPrice(Double.parseDouble(request.get("price").toString()));
            if (request.containsKey("image") && request.get("image") != null) {
                variant.setImage(request.get("image").toString());
            }

            Variant saved = variantRepository.save(variant);
            response.put("success", true);
            response.put("message", "Variant added successfully!");
            response.put("variant", saved);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to add variant: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/variant/all")
    public ResponseEntity<List<Variant>> getAllVariants() {
        return ResponseEntity.ok(variantRepository.findAll());
    }

    @GetMapping("/variant/{id}")
    public ResponseEntity<?> getVariantById(@PathVariable Long id) {
        Optional<Variant> v = variantRepository.findById(id);
        if (v.isPresent()) {
            return ResponseEntity.ok(v.get());
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("Variant not found");
        }
    }

    @PutMapping("/variant/update")
    public ResponseEntity<?> updateVariant(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        try {
            Long variantId = Long.parseLong(request.get("id").toString());
            Optional<Variant> optionalVariant = variantRepository.findById(variantId);
            if (optionalVariant.isEmpty()) {
                response.put("success", false);
                response.put("message", "Variant not found!");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            Long companyId = Long.parseLong(request.get("companyId").toString());
            Optional<Company> optionalCompany = companyRepository.findById(companyId);
            if (optionalCompany.isEmpty()) {
                response.put("success", false);
                response.put("message", "Company not found!");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            Variant variant = optionalVariant.get();
            variant.setName(request.get("name").toString());
            variant.setCompany(optionalCompany.get());
            variant.setDescription(request.get("description").toString());
            variant.setFuelType(request.get("fuelType").toString());
            variant.setSeatCapacity(Integer.parseInt(request.get("seatCapacity").toString()));
            variant.setModel(request.get("model").toString());
            variant.setYear(Integer.parseInt(request.get("year").toString()));
            variant.setIsAc(request.get("isAc").toString());
            variant.setPrice(Double.parseDouble(request.get("price").toString()));
            if (request.containsKey("image") && request.get("image") != null && !request.get("image").toString().isEmpty()) {
                variant.setImage(request.get("image").toString());
            }

            Variant saved = variantRepository.save(variant);
            response.put("success", true);
            response.put("message", "Variant updated successfully!");
            response.put("variant", saved);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to update variant: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @DeleteMapping("/variant/delete/{id}")
    public ResponseEntity<?> deleteVariant(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            // Delete vehicles associated with this variant first
            List<Vehicle> vehicles = vehicleRepository.findByVariantId(id);
            vehicleRepository.deleteAll(vehicles);
            
            variantRepository.deleteById(id);
            response.put("success", true);
            response.put("message", "Variant deleted successfully!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to delete variant: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    // Vehicle endpoints
    @PostMapping("/vehicle/add")
    public ResponseEntity<?> addVehicle(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        try {
            Long variantId = Long.parseLong(request.get("variantId").toString());
            Optional<Variant> optionalVariant = variantRepository.findById(variantId);
            if (optionalVariant.isEmpty()) {
                response.put("success", false);
                response.put("message", "Variant not found!");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            Vehicle vehicle = new Vehicle();
            vehicle.setRegistrationNumber(request.get("registrationNumber").toString());
            vehicle.setVariant(optionalVariant.get());
            vehicle.setStatus("Available");

            Vehicle saved = vehicleRepository.save(vehicle);
            response.put("success", true);
            response.put("message", "Vehicle added successfully!");
            response.put("vehicle", saved);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to add vehicle: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/vehicle/variant/{variantId}")
    public ResponseEntity<List<Vehicle>> getVehiclesByVariant(@PathVariable Long variantId) {
        return ResponseEntity.ok(vehicleRepository.findByVariantId(variantId));
    }

    @GetMapping("/vehicle/variant/{variantId}/available")
    public ResponseEntity<List<Vehicle>> getAvailableVehiclesByVariant(@PathVariable Long variantId) {
        return ResponseEntity.ok(vehicleRepository.findByVariantIdAndStatus(variantId, "Available"));
    }

    @DeleteMapping("/vehicle/delete/{id}")
    public ResponseEntity<?> deleteVehicle(@PathVariable Long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            vehicleRepository.deleteById(id);
            response.put("success", true);
            response.put("message", "Vehicle deleted successfully!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to delete vehicle: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/vehicle/{id}")
    public ResponseEntity<?> getVehicleById(@PathVariable Long id) {
        Optional<Vehicle> v = vehicleRepository.findById(id);
        return v.isPresent() ? ResponseEntity.ok(v.get()) : ResponseEntity.status(HttpStatus.NOT_FOUND).body("Vehicle not found");
    }

    @PutMapping("/vehicle/{id}/status")
    public ResponseEntity<?> updateVehicleStatus(@PathVariable Long id, @RequestParam String status) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<Vehicle> optionalVehicle = vehicleRepository.findById(id);
            if (optionalVehicle.isEmpty()) {
                response.put("success", false);
                response.put("message", "Vehicle not found!");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            Vehicle vehicle = optionalVehicle.get();
            vehicle.setStatus(status);
            vehicleRepository.save(vehicle);
            response.put("success", true);
            response.put("message", "Vehicle status updated successfully!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Failed to update vehicle status: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
