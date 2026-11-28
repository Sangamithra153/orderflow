package com.orderflow.dto;

import java.math.BigDecimal;

public record RevenuePointDto(
        String label,       // e.g. "2026-11-28" or "Week 47" or "Nov 2026"
        BigDecimal revenue,
        long orderCount
) {}
