package com.orderflow.dto;

import java.math.BigDecimal;
import java.util.List;

public record AnalyticsOverviewResponse(
        BigDecimal totalRevenue,
        long totalOrders,
        BigDecimal averageOrderValue,
        long totalUnitsSold,
        double cancellationRate,
        long cancelledOrdersCount,
        List<RevenuePointDto> dailyRevenue,
        List<RevenuePointDto> weeklyRevenue,
        List<RevenuePointDto> monthlyRevenue,
        List<OrderTrendPointDto> orderTrends,
        List<TopProductDto> topProducts,
        CancellationStatsDto cancellationStats
) {}
