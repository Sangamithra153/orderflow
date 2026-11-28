package com.orderflow.dto;

import java.util.List;

public record OperationsSummaryResponse(
        long ordersAwaitingPacking,
        long ordersAwaitingShipment,
        long ordersShipped,
        long ordersCancelled,
        long lowStockProducts,
        long outOfStockProducts,
        List<OperationalAlertDto> alerts,
        List<OperationalActivityDto> recentActivities
) {}
