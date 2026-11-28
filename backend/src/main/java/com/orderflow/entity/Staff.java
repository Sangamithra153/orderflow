package com.orderflow.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "staff_users", indexes = {
    @Index(name = "idx_staff_email", columnList = "email", unique = true),
    @Index(name = "idx_staff_status", columnList = "status")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Staff {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false, length = 50)
    private String role; // STORE_MANAGER, STORE_OPERATIONS, FULFILMENT_LEAD, STORE_ASSOCIATE

    @Column(nullable = false, length = 100)
    private String storeLocation;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    @Builder.Default
    private StaffStatus status = StaffStatus.PENDING_APPROVAL;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    private LocalDateTime approvedAt;

    private String approvedBy;
}
