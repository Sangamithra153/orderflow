package com.orderflow.dto;

import com.orderflow.entity.ActivityType;
import com.orderflow.entity.OperationalActivity;

import java.time.LocalDateTime;

public record OperationalActivityDto(
        Long id,
        ActivityType type,
        String title,
        String description,
        String reference,
        LocalDateTime createdAt
) {
    public static OperationalActivityDto from(OperationalActivity a) {
        return new OperationalActivityDto(
                a.getId(),
                a.getType(),
                a.getTitle(),
                a.getDescription(),
                a.getReference(),
                a.getCreatedAt()
        );
    }
}
