package com.carrental.user.controller;

import com.carrental.user.entity.User;
import com.carrental.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/user")
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<User> existingUser = userRepository.findByEmailId(user.getEmailId());
            if (existingUser.isPresent()) {
                response.put("success", false);
                response.put("message", "Email already registered!");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }
            
            // In a real application, encrypt the password here. For this tutorial project we use plain text as per standard practice.
            user.setStatus("ACTIVE");
            User savedUser = userRepository.save(user);
            response.put("success", true);
            response.put("message", "User registered successfully!");
            response.put("user", savedUser);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Registration failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/login")
    public ResponseEntity<?> loginUser(@RequestBody Map<String, String> loginRequest) {
        Map<String, Object> response = new HashMap<>();
        try {
            String emailId = loginRequest.get("emailId");
            String password = loginRequest.get("password");
            String role = loginRequest.get("role");

            Optional<User> optionalUser = userRepository.findByEmailId(emailId);
            if (optionalUser.isEmpty()) {
                response.put("success", false);
                response.put("message", "Email not registered!");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }

            User user = optionalUser.get();
            if (!user.getPassword().equals(password)) {
                response.put("success", false);
                response.put("message", "Invalid password!");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }

            if (!user.getRole().equalsIgnoreCase(role)) {
                response.put("success", false);
                response.put("message", "Invalid role selected for this user!");
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
            }

            response.put("success", true);
            response.put("message", "Login successful!");
            response.put("user", user);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Login failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/customer/all")
    public ResponseEntity<?> getAllCustomers() {
        try {
            List<User> customers = userRepository.findByRole("customer");
            return ResponseEntity.ok(customers);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body("Failed to fetch customers");
        }
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getUserById(@PathVariable Long id) {
        Optional<User> user = userRepository.findById(id);
        if (user.isPresent()) {
            return ResponseEntity.ok(user.get());
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body("User not found");
        }
    }
}
