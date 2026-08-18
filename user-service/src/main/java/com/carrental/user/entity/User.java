package com.carrental.user.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Entity
@Table(name = "users")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class User {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "first_name", nullable = false)
    private String firstName;
    
    @Column(name = "last_name", nullable = false)
    private String lastName;
    
    @Column(name = "email_id", unique = true, nullable = false)
    private String emailId;
    
    @Column(nullable = false)
    private String password;
    
    @Column(name = "contact_no", nullable = false)
    private String contactNo;
    
    @Column(nullable = false)
    private String street;
    
    @Column(nullable = false)
    private String city;
    
    @Column(nullable = false)
    private String pincode;
    
    @Column(nullable = false)
    private String role; // "admin" or "customer"
    
    @Column(nullable = false)
    private String status = "ACTIVE";
}
