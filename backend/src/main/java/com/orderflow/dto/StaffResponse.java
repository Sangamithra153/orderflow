package com.orderflow.dto;

import com.orderflow.entity.Staff;
import com.orderflow.entity.StaffStatus;

import java.time.LocalDateTime;

public record StaffResponse(
        Long id,
        String name,
        String email,
        String role,
        String storeLocation,
        StaffStatus status,
        LocalDateTime createdAt,
        LocalDateTime approvedAt,
        String approvedBy
) {
    public static StaffResponse from(Staff staff) {
        return new StaffResponse(
                staff.getId(),
                staff.getName(),
                staff.getEmail(),
                staff.getRole(),
                staff.getStoreLocation(),
                staff.getStatus(),
                staff.getCreatedAt(),
                staff.getApprovedAt(),
                staff.getApprovedBy()
        );
    }
}
