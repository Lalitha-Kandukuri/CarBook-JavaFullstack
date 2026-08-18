package com.carrental.car.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "variant")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class Variant {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(name = "fuel_type", nullable = false)
    private String fuelType; // "Petrol", "Diesel", "CNG", "Electric"
    
    @Column(name = "seat_capacity", nullable = false)
    private Integer seatCapacity;
    
    @Column(nullable = false)
    private String model;
    
    @Column(nullable = false)
    private Integer year;
    
    @Column(name = "is_ac", nullable = false)
    private String isAc; // "Yes" or "No"
    
    @Column(nullable = false)
    private Double price; // price per day
    
    @Lob
    @Column(columnDefinition = "LONGTEXT")
    private String image; // Base64 image data
}
