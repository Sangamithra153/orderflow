package com.orderflow.dto;

import java.util.List;

public record DashboardResponse(
        long totalOrders,
        long placedOrders,
        long packedOrders,
        long shippedOrders,
        long cancelledOrders,
        long totalProducts,
        long totalStock,
        long lowStockProducts,
        long outOfStockProducts,
        List<OrderResponse> recentOrders
) {}
