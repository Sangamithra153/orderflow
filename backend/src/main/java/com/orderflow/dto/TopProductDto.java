package com.orderflow.dto;

import java.math.BigDecimal;

public record TopProductDto(
        Long productId,
        String name,
        String sku,
        long unitsSold,
        BigDecimal revenue,
        String imageUrl
) {}
