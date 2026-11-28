package com.orderflow.dto;

import java.util.List;

public record CancellationStatsDto(
        long totalCancelled,
        double cancellationRate,
        List<RevenuePointDto> cancellationTrends
) {}
