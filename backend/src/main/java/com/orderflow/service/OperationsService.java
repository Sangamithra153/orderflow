package com.orderflow.service;

import com.orderflow.dto.OperationalActivityDto;
import com.orderflow.dto.OperationalAlertDto;
import com.orderflow.dto.OperationsSummaryResponse;
import com.orderflow.entity.ActivityType;
import com.orderflow.entity.OperationalActivity;
import com.orderflow.entity.OrderStatus;
import com.orderflow.repository.OperationalActivityRepository;
import com.orderflow.repository.OrderRepository;
import com.orderflow.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class OperationsService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final OperationalActivityRepository activityRepository;

    @Transactional
    public void recordActivity(ActivityType type, String title, String description, String reference) {
        try {
            OperationalActivity activity = OperationalActivity.builder()
                    .type(type)
                    .title(title)
                    .description(description)
                    .reference(reference)
                    .build();
            activityRepository.save(activity);
        } catch (Exception e) {
            log.error("Failed to record activity log: {}", e.getMessage(), e);
        }
    }

    @Transactional(readOnly = true)
    public OperationsSummaryResponse getSummary() {
        long awaitingPacking = orderRepository.countByStatus(OrderStatus.PLACED);
        long awaitingShipment = orderRepository.countByStatus(OrderStatus.PACKED);
        long shipped = orderRepository.countByStatus(OrderStatus.SHIPPED);
        long cancelled = orderRepository.countByStatus(OrderStatus.CANCELLED);
        long lowStock = productRepository.countLowStock();
        long outOfStock = productRepository.countOutOfStock();

        List<OperationalAlertDto> alerts = new ArrayList<>();

        if (awaitingPacking > 0) {
            alerts.add(new OperationalAlertDto(
                    "ALERT_PACKING",
                    "PACKING_NEEDED",
                    awaitingPacking + (awaitingPacking == 1 ? " order is" : " orders are") + " awaiting packing.",
                    awaitingPacking,
                    "warning",
                    "/orders?status=PLACED"
            ));
        }

        if (awaitingShipment > 0) {
            alerts.add(new OperationalAlertDto(
                    "ALERT_SHIPMENT",
                    "SHIPMENT_READY",
                    awaitingShipment + (awaitingShipment == 1 ? " order is" : " orders are") + " ready for shipment.",
                    awaitingShipment,
                    "info",
                    "/orders?status=PACKED"
            ));
        }

        if (outOfStock > 0) {
            alerts.add(new OperationalAlertDto(
                    "ALERT_OOS",
                    "OUT_OF_STOCK",
                    outOfStock + (outOfStock == 1 ? " product is" : " products are") + " out of stock.",
                    outOfStock,
                    "error",
                    "/inventory?status=OOS"
            ));
        }

        if (lowStock > 0) {
            alerts.add(new OperationalAlertDto(
                    "ALERT_LOW_STOCK",
                    "LOW_STOCK",
                    lowStock + (lowStock == 1 ? " product is" : " products are") + " running low on stock.",
                    lowStock,
                    "warning",
                    "/inventory?status=LOW"
            ));
        }

        if (alerts.isEmpty()) {
            alerts.add(new OperationalAlertDto(
                    "ALERT_ALL_CLEAR",
                    "ALL_CLEAR",
                    "All operations are running smoothly with no immediate bottlenecks.",
                    0,
                    "success",
                    "/dashboard"
            ));
        }

        List<OperationalActivityDto> recentActivities = activityRepository.findTop25ByOrderByCreatedAtDesc()
                .stream()
                .map(OperationalActivityDto::from)
                .toList();

        return new OperationsSummaryResponse(
                awaitingPacking,
                awaitingShipment,
                shipped,
                cancelled,
                lowStock,
                outOfStock,
                alerts,
                recentActivities
        );
    }
}
