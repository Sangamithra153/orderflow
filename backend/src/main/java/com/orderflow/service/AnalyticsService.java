package com.orderflow.service;

import com.orderflow.dto.*;
import com.orderflow.entity.Order;
import com.orderflow.entity.OrderItem;
import com.orderflow.entity.OrderStatus;
import com.orderflow.repository.OrderRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class AnalyticsService {

    private final OrderRepository orderRepository;

    public AnalyticsOverviewResponse getOverview() {
        List<Order> allOrders = orderRepository.findAllByOrderByCreatedAtDesc();

        long totalOrders = allOrders.size();
        List<Order> validOrders = allOrders.stream()
                .filter(o -> o.getStatus() != OrderStatus.CANCELLED)
                .toList();

        // 1. Total Revenue (excluding cancelled orders, using BigDecimal)
        BigDecimal totalRevenue = validOrders.stream()
                .map(Order::getTotalAmount)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // 2. Average Order Value
        BigDecimal aov = BigDecimal.ZERO;
        if (!validOrders.isEmpty()) {
            aov = totalRevenue.divide(BigDecimal.valueOf(validOrders.size()), 2, RoundingMode.HALF_UP);
        }

        // 3. Total Units Sold
        long totalUnitsSold = validOrders.stream()
                .filter(o -> o.getOrderItems() != null)
                .flatMap(o -> o.getOrderItems().stream())
                .mapToLong(OrderItem::getQuantity)
                .sum();

        // 4. Cancellation Rate
        long cancelledOrdersCount = allOrders.stream()
                .filter(o -> o.getStatus() == OrderStatus.CANCELLED)
                .count();

        double cancellationRate = 0.0;
        if (totalOrders > 0) {
            cancellationRate = Math.round(((double) cancelledOrdersCount / totalOrders * 100.0) * 10.0) / 10.0;
        }

        // 5. Daily, Weekly, Monthly Revenue
        List<RevenuePointDto> dailyRevenue = computeDailyRevenue(validOrders);
        List<RevenuePointDto> weeklyRevenue = computeWeeklyRevenue(validOrders);
        List<RevenuePointDto> monthlyRevenue = computeMonthlyRevenue(validOrders);

        // 6. Order Volume & Status Trends
        List<OrderTrendPointDto> orderTrends = computeOrderTrends(allOrders);

        // 7. Top Selling Products
        List<TopProductDto> topProducts = computeTopProducts(validOrders);

        // 8. Cancellation Stats & Trends
        List<RevenuePointDto> cancelTrends = computeCancellationTrends(allOrders);
        CancellationStatsDto cancellationStats = new CancellationStatsDto(
                cancelledOrdersCount,
                cancellationRate,
                cancelTrends
        );

        return new AnalyticsOverviewResponse(
                totalRevenue,
                totalOrders,
                aov,
                totalUnitsSold,
                cancellationRate,
                cancelledOrdersCount,
                dailyRevenue,
                weeklyRevenue,
                monthlyRevenue,
                orderTrends,
                topProducts,
                cancellationStats
        );
    }

    private List<RevenuePointDto> computeDailyRevenue(List<Order> orders) {
        // Group last 7 days or existing dates
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd");
        Map<LocalDate, List<Order>> grouped = orders.stream()
                .collect(Collectors.groupingBy(o -> o.getCreatedAt().toLocalDate()));

        LocalDate today = LocalDate.now();
        List<RevenuePointDto> points = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            List<Order> dayOrders = grouped.getOrDefault(d, Collections.emptyList());
            BigDecimal rev = dayOrders.stream()
                    .map(Order::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            points.add(new RevenuePointDto(d.format(formatter), rev, dayOrders.size()));
        }
        return points;
    }

    private List<RevenuePointDto> computeWeeklyRevenue(List<Order> orders) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd");
        LocalDate today = LocalDate.now();
        List<RevenuePointDto> points = new ArrayList<>();

        for (int i = 3; i >= 0; i--) {
            LocalDate start = today.minusDays((i + 1) * 7L - 1);
            LocalDate end = today.minusDays(i * 7L);
            List<Order> weekOrders = orders.stream()
                    .filter(o -> {
                        LocalDate d = o.getCreatedAt().toLocalDate();
                        return !d.isBefore(start) && !d.isAfter(end);
                    })
                    .toList();
            BigDecimal rev = weekOrders.stream()
                    .map(Order::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            String label = "Wk " + (4 - i) + " (" + end.format(formatter) + ")";
            points.add(new RevenuePointDto(label, rev, weekOrders.size()));
        }
        return points;
    }

    private List<RevenuePointDto> computeMonthlyRevenue(List<Order> orders) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM yyyy");
        LocalDate today = LocalDate.now();
        List<RevenuePointDto> points = new ArrayList<>();

        for (int i = 5; i >= 0; i--) {
            LocalDate m = today.minusMonths(i);
            List<Order> monthOrders = orders.stream()
                    .filter(o -> o.getCreatedAt().getYear() == m.getYear() &&
                                 o.getCreatedAt().getMonth() == m.getMonth())
                    .toList();
            BigDecimal rev = monthOrders.stream()
                    .map(Order::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            points.add(new RevenuePointDto(m.format(formatter), rev, monthOrders.size()));
        }
        return points;
    }

    private List<OrderTrendPointDto> computeOrderTrends(List<Order> orders) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd");
        LocalDate today = LocalDate.now();
        List<OrderTrendPointDto> points = new ArrayList<>();

        Map<LocalDate, List<Order>> grouped = orders.stream()
                .collect(Collectors.groupingBy(o -> o.getCreatedAt().toLocalDate()));

        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            List<Order> dayOrders = grouped.getOrDefault(d, Collections.emptyList());
            long placed = dayOrders.stream().filter(o -> o.getStatus() == OrderStatus.PLACED).count();
            long packed = dayOrders.stream().filter(o -> o.getStatus() == OrderStatus.PACKED).count();
            long shipped = dayOrders.stream().filter(o -> o.getStatus() == OrderStatus.SHIPPED).count();
            long cancelled = dayOrders.stream().filter(o -> o.getStatus() == OrderStatus.CANCELLED).count();
            points.add(new OrderTrendPointDto(d.format(formatter), placed, packed, shipped, cancelled, dayOrders.size()));
        }
        return points;
    }

    private List<TopProductDto> computeTopProducts(List<Order> orders) {
        Map<String, TopProductAccumulator> accMap = new HashMap<>();

        for (Order order : orders) {
            if (order.getOrderItems() == null) continue;
            for (OrderItem item : order.getOrderItems()) {
                String key = item.getProduct() != null ? item.getProduct().getSku() : item.getSkuSnapshot();
                TopProductAccumulator acc = accMap.computeIfAbsent(key, k -> new TopProductAccumulator(
                        item.getProduct() != null ? item.getProduct().getId() : 0L,
                        item.getProductNameSnapshot(),
                        item.getSkuSnapshot(),
                        item.getProduct() != null ? item.getProduct().getImageUrl() : ""
                ));
                acc.unitsSold += item.getQuantity();
                acc.revenue = acc.revenue.add(item.getSubtotal() != null ? item.getSubtotal() : BigDecimal.ZERO);
            }
        }

        return accMap.values().stream()
                .sorted((a, b) -> Long.compare(b.unitsSold, a.unitsSold))
                .map(a -> new TopProductDto(a.productId, a.name, a.sku, a.unitsSold, a.revenue, a.imageUrl))
                .limit(10)
                .toList();
    }

    private List<RevenuePointDto> computeCancellationTrends(List<Order> orders) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("MMM dd");
        LocalDate today = LocalDate.now();
        List<RevenuePointDto> points = new ArrayList<>();

        Map<LocalDate, List<Order>> grouped = orders.stream()
                .filter(o -> o.getStatus() == OrderStatus.CANCELLED)
                .collect(Collectors.groupingBy(o -> o.getCreatedAt().toLocalDate()));

        for (int i = 6; i >= 0; i--) {
            LocalDate d = today.minusDays(i);
            List<Order> dayOrders = grouped.getOrDefault(d, Collections.emptyList());
            BigDecimal loss = dayOrders.stream()
                    .map(Order::getTotalAmount)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            points.add(new RevenuePointDto(d.format(formatter), loss, dayOrders.size()));
        }
        return points;
    }

    private static class TopProductAccumulator {
        Long productId;
        String name;
        String sku;
        String imageUrl;
        long unitsSold = 0;
        BigDecimal revenue = BigDecimal.ZERO;

        TopProductAccumulator(Long productId, String name, String sku, String imageUrl) {
            this.productId = productId;
            this.name = name;
            this.sku = sku;
            this.imageUrl = imageUrl;
        }
    }
}
