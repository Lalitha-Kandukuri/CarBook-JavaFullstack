package com.carrental.booking.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Map;

@Entity
@Table(name = "booking")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Booking {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "customer_id", nullable = false)
    private Long customerId;
    
    @Column(name = "variant_id", nullable = false)
    private Long variantId;
    
    @Column(name = "vehicle_id")
    private Long vehicleId; // Assigned vehicle ID (from Car Service) when approved
    
    @Column(name = "start_date", nullable = false)
    private String startDate;
    
    @Column(name = "end_date", nullable = false)
    private String endDate;
    
    @Column(name = "total_days", nullable = false)
    private Integer totalDays;
    
    @Column(name = "total_bill", nullable = false)
    private Double totalBill;
    
    @Column(nullable = false)
    private String status = "Pending"; // "Pending", "Approved", "Rejected", "Cancelled"
    
    @Column(name = "payment_status", nullable = false)
    private String paymentStatus = "Pending"; // "Pending", "Paid"
    
    @Transient
    private Map<String, Object> customer;
    
    @Transient
    private Map<String, Object> variant;
    
    @Transient
    private Map<String, Object> vehicle;
}
