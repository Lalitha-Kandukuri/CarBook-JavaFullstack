package com.carrental.booking.controller;

import com.carrental.booking.entity.Booking;
import com.carrental.booking.entity.Payment;
import com.carrental.booking.repository.BookingRepository;
import com.carrental.booking.repository.PaymentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/booking")
@CrossOrigin(origins = "*")
public class BookingController {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private RestTemplate restTemplate;

    // Helper method to enrich booking with data from User Service and Car Service
    @SuppressWarnings("unchecked")
    private void enrichBooking(Booking booking) {
        try {
            Map<String, Object> customer = restTemplate.getForObject(
                "http://user-service/api/user/" + booking.getCustomerId(), Map.class);
            booking.setCustomer(customer);
        } catch (Exception e) {
            // If user-service is down or customer not found, log it
            System.err.println("Failed to fetch customer info: " + e.getMessage());
        }

        try {
            Map<String, Object> variant = restTemplate.getForObject(
                "http://car-service/api/car/variant/" + booking.getVariantId(), Map.class);
            booking.setVariant(variant);
        } catch (Exception e) {
            System.err.println("Failed to fetch variant info: " + e.getMessage());
        }

        if (booking.getVehicleId() != null) {
            try {
                Map<String, Object> vehicle = restTemplate.getForObject(
                    "http://car-service/api/car/vehicle/" + booking.getVehicleId(), Map.class);
                booking.setVehicle(vehicle);
            } catch (Exception e) {
                System.err.println("Failed to fetch vehicle info: " + e.getMessage());
            }
        }
    }

    @PostMapping("/add")
    public ResponseEntity<?> addBooking(@RequestBody Booking booking) {
        Map<String, Object> response = new HashMap<>();
        try {
            booking.setStatus("Pending");
            booking.setPaymentStatus("Pending");
            Booking saved = bookingRepository.save(booking);
            response.put("success", true);
            response.put("message", "Booking request submitted successfully! Pending Admin approval.");
            response.put("booking", saved);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Booking failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @GetMapping("/all")
    public ResponseEntity<List<Booking>> getAllBookings() {
        List<Booking> bookings = bookingRepository.findAll();
        bookings.forEach(this::enrichBooking);
        return ResponseEntity.ok(bookings);
    }

    @GetMapping("/customer/{customerId}")
    public ResponseEntity<List<Booking>> getCustomerBookings(@PathVariable Long customerId) {
        List<Booking> bookings = bookingRepository.findByCustomerId(customerId);
        bookings.forEach(this::enrichBooking);
        return ResponseEntity.ok(bookings);
    }

    @PutMapping("/approve")
    public ResponseEntity<?> approveBooking(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        try {
            Long bookingId = Long.parseLong(request.get("bookingId").toString());
            Long vehicleId = Long.parseLong(request.get("vehicleId").toString());

            Optional<Booking> optionalBooking = bookingRepository.findById(bookingId);
            if (optionalBooking.isEmpty()) {
                response.put("success", false);
                response.put("message", "Booking not found!");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            Booking booking = optionalBooking.get();
            booking.setStatus("Approved");
            booking.setVehicleId(vehicleId);
            bookingRepository.save(booking);

            // Call Car Service to update vehicle status to "Booked"
            try {
                restTemplate.put("http://car-service/api/car/vehicle/" + vehicleId + "/status?status=Booked", null);
            } catch (Exception e) {
                System.err.println("Failed to update vehicle status in Car Service: " + e.getMessage());
            }

            response.put("success", true);
            response.put("message", "Booking approved and vehicle assigned successfully!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Approval failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PutMapping("/reject/{bookingId}")
    public ResponseEntity<?> rejectBooking(@PathVariable Long bookingId) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<Booking> optionalBooking = bookingRepository.findById(bookingId);
            if (optionalBooking.isEmpty()) {
                response.put("success", false);
                response.put("message", "Booking not found!");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            Booking booking = optionalBooking.get();
            booking.setStatus("Rejected");
            bookingRepository.save(booking);

            response.put("success", true);
            response.put("message", "Booking rejected successfully!");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Rejection failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }

    @PostMapping("/pay")
    public ResponseEntity<?> payForBooking(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();
        try {
            Long bookingId = Long.parseLong(request.get("bookingId").toString());
            String transactionId = request.get("transactionId").toString();
            String paymentMode = request.get("paymentMode").toString();
            Double amount = Double.parseDouble(request.get("amount").toString());

            Optional<Booking> optionalBooking = bookingRepository.findById(bookingId);
            if (optionalBooking.isEmpty()) {
                response.put("success", false);
                response.put("message", "Booking not found!");
                return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(response);
            }

            Booking booking = optionalBooking.get();
            booking.setPaymentStatus("Paid");
            booking.setStatus("Confirmed");
            bookingRepository.save(booking);

            Payment payment = new Payment();
            payment.setBookingId(bookingId);
            payment.setTransactionId(transactionId);
            payment.setAmount(amount);
            payment.setPaymentMode(paymentMode);
            
            DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
            payment.setPaymentDate(LocalDateTime.now().format(dtf));
            
            paymentRepository.save(payment);

            response.put("success", true);
            response.put("message", "Payment processed successfully! Booking Confirmed.");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Payment failed: " + e.getMessage());
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(response);
        }
    }
}
