package com.carrental.booking.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "payment")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Payment {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "booking_id", nullable = false)
    private Long bookingId;
    
    @Column(name = "transaction_id", nullable = false)
    private String transactionId;
    
    @Column(nullable = false)
    private Double amount;
    
    @Column(name = "payment_date", nullable = false)
    private String paymentDate;
    
    @Column(name = "payment_mode", nullable = false)
    private String paymentMode;
}
