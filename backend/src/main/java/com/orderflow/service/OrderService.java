package com.orderflow.service;

import com.orderflow.dto.*;
import com.orderflow.entity.*;
import com.orderflow.exception.*;
import com.orderflow.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class OrderService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;
    private final OrderItemRepository orderItemRepository;
    private final OperationalActivityRepository activityRepository;

    private void recordActivity(ActivityType type, String title, String description, String reference) {
        if (activityRepository != null) {
            try {
                activityRepository.save(OperationalActivity.builder()
                        .type(type)
                        .title(title)
                        .description(description)
                        .reference(reference)
                        .build());
            } catch (Exception e) {
                log.warn("Could not record operational activity: {}", e.getMessage());
            }
        }
    }

    // ─── Create Order (Atomic) ───────────────────────────────────────────────

    @Transactional
    public OrderResponse createOrder(CreateOrderRequest request) {
        validateRequest(request);

        // Extract product IDs in ascending order to prevent deadlocks
        List<Long> productIds = request.items().stream()
                .map(CreateOrderRequest.OrderItemRequest::productId)
                .distinct()
                .sorted()
                .collect(Collectors.toList());

        // Lock all requested product rows in one query (ascending ID order)
        List<Product> lockedProducts = productRepository.findAllByIdWithLock(productIds);

        // Verify all requested products exist
        if (lockedProducts.size() != productIds.size()) {
            Set<Long> foundIds = lockedProducts.stream().map(Product::getId).collect(Collectors.toSet());
            List<Long> missing = productIds.stream().filter(id -> !foundIds.contains(id)).toList();
            throw new ResourceNotFoundException("Products not found with IDs: " + missing);
        }

        Map<Long, Product> productMap = lockedProducts.stream()
                .collect(Collectors.toMap(Product::getId, p -> p));

        // Build a merged item map (handle duplicate productIds by summing quantities)
        Map<Long, Integer> quantityMap = new LinkedHashMap<>();
        for (CreateOrderRequest.OrderItemRequest item : request.items()) {
            quantityMap.merge(item.productId(), item.quantity(), Integer::sum);
        }

        // ── Validate every product's stock BEFORE deducting any ──────────────
        List<String> stockErrors = new ArrayList<>();
        for (Map.Entry<Long, Integer> entry : quantityMap.entrySet()) {
            Product product = productMap.get(entry.getKey());
            int requested = entry.getValue();
            if (product.getStockQuantity() < requested) {
                stockErrors.add(String.format("'%s' (SKU: %s): requested %d, available %d",
                        product.getName(), product.getSku(), requested, product.getStockQuantity()));
            }
        }

        if (!stockErrors.isEmpty()) {
            throw new InsufficientStockException(
                    "Insufficient stock for: " + String.join("; ", stockErrors));
        }

        // ── All stock checks passed — deduct and build order ─────────────────
        BigDecimal total = BigDecimal.ZERO;
        Order order = Order.builder()
                .orderReference(generateReference())
                .status(OrderStatus.PLACED)
                .totalAmount(BigDecimal.ZERO)
                .customerName(request.customerName())
                .phoneNumber(request.phoneNumber())
                .email(request.email() != null ? request.email() : "")
                .addressLine1(request.addressLine1())
                .addressLine2(request.addressLine2() != null ? request.addressLine2() : "")
                .city(request.city())
                .state(request.state())
                .pinCode(request.pinCode())
                .orderNotes(request.orderNotes() != null ? request.orderNotes() : "")
                .build();
        order = orderRepository.save(order);

        List<OrderItem> items = new ArrayList<>();
        for (Map.Entry<Long, Integer> entry : quantityMap.entrySet()) {
            Product product = productMap.get(entry.getKey());
            int quantity = entry.getValue();

            // Deduct stock
            product.setStockQuantity(product.getStockQuantity() - quantity);
            productRepository.save(product);

            BigDecimal subtotal = product.getPrice().multiply(BigDecimal.valueOf(quantity));
            total = total.add(subtotal);

            OrderItem item = OrderItem.builder()
                    .order(order)
                    .product(product)
                    .productNameSnapshot(product.getName())
                    .skuSnapshot(product.getSku())
                    .quantity(quantity)
                    .unitPrice(product.getPrice())
                    .subtotal(subtotal)
                    .build();
            items.add(item);
        }

        orderItemRepository.saveAll(items);
        order.setTotalAmount(total);
        order.setOrderItems(items);
        order = orderRepository.save(order);

        // Record Operational Activities
        recordActivity(ActivityType.ORDER_CREATED, "New Order Placed",
                String.format("Order %s placed by %s for ₹%s (%d items)",
                        order.getOrderReference(), order.getCustomerName(), order.getTotalAmount(), items.size()),
                order.getOrderReference());
        recordActivity(ActivityType.STOCK_DEDUCTED, "Product Stock Reduced",
                String.format("Deducted stock for %d products in order %s", items.size(), order.getOrderReference()),
                order.getOrderReference());

        log.info("Order created: {} | Customer: {} | Destination: {}, {} | Total: {} | Items: {}",
                order.getOrderReference(), order.getCustomerName(), order.getCity(), order.getState(), order.getTotalAmount(), items.size());
        return OrderResponse.from(order);
    }

    // ─── Update Status ───────────────────────────────────────────────────────

    @Transactional
    public OrderResponse updateStatus(Long orderId, UpdateStatusRequest request) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        validateTransition(order.getStatus(), request.status());
        order.setStatus(request.status());
        order = orderRepository.save(order);

        // Record Operational Activity
        if (request.status() == OrderStatus.PACKED) {
            recordActivity(ActivityType.ORDER_PACKED, "Order Packed",
                    String.format("Order %s has been packed and is ready for dispatch", order.getOrderReference()),
                    order.getOrderReference());
        } else if (request.status() == OrderStatus.SHIPPED) {
            recordActivity(ActivityType.ORDER_SHIPPED, "Order Shipped",
                    String.format("Order %s shipped to %s, %s",
                            order.getOrderReference(), order.getCity(), order.getState()),
                    order.getOrderReference());
        }

        log.info("Order {} status changed to {}", order.getOrderReference(), request.status());
        return OrderResponse.from(order);
    }

    // ─── Cancel Order (Atomic) ───────────────────────────────────────────────

    @Transactional
    public OrderResponse cancelOrder(Long orderId) {
        // Lock the order row first
        Order order = orderRepository.findByIdWithLock(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + orderId));

        OrderStatus current = order.getStatus();
        if (current == OrderStatus.SHIPPED) {
            throw new InvalidOrderStateException(
                    "Cannot cancel a SHIPPED order. Status is: " + current);
        }
        if (current == OrderStatus.CANCELLED) {
            throw new InvalidOrderStateException(
                    "Order is already CANCELLED. Stock has already been restored.");
        }

        // Lock and restore stock for all order items
        List<Long> productIds = order.getOrderItems().stream()
                .map(oi -> oi.getProduct().getId())
                .distinct()
                .sorted()
                .collect(Collectors.toList());

        List<Product> lockedProducts = productRepository.findAllByIdWithLock(productIds);
        Map<Long, Product> productMap = lockedProducts.stream()
                .collect(Collectors.toMap(Product::getId, p -> p));

        for (OrderItem item : order.getOrderItems()) {
            Product product = productMap.get(item.getProduct().getId());
            if (product != null) {
                product.setStockQuantity(product.getStockQuantity() + item.getQuantity());
                productRepository.save(product);
                log.info("Restored {} units to product {} ({})",
                        item.getQuantity(), product.getName(), product.getSku());
            }
        }

        order.setStatus(OrderStatus.CANCELLED);
        order = orderRepository.save(order);

        // Record Operational Activities
        recordActivity(ActivityType.ORDER_CANCELLED, "Order Cancelled",
                String.format("Order %s was cancelled by staff", order.getOrderReference()),
                order.getOrderReference());
        recordActivity(ActivityType.STOCK_RESTORED, "Product Stock Restored",
                String.format("Restored stock units for all items in cancelled order %s", order.getOrderReference()),
                order.getOrderReference());

        log.info("Order {} CANCELLED. Stock restored.", order.getOrderReference());
        return OrderResponse.from(order);
    }

    // ─── Queries ─────────────────────────────────────────────────────────────

    @Transactional(readOnly = true)
    public List<OrderResponse> getOrders(String status, String search) {
        OrderStatus parsedStatus = parseStatus(status);
        String safeSearch = (search != null && !search.isBlank()) ? search.trim() : null;

        List<Order> orders;
        if (parsedStatus != null && safeSearch != null) {
            orders = orderRepository
                    .findByStatusAndOrderReferenceContainingIgnoreCaseOrStatusAndCustomerNameContainingIgnoreCaseOrStatusAndCityContainingIgnoreCaseOrderByCreatedAtDesc(
                            parsedStatus, safeSearch, parsedStatus, safeSearch, parsedStatus, safeSearch);
        } else if (parsedStatus != null) {
            orders = orderRepository.findByStatusOrderByCreatedAtDesc(parsedStatus);
        } else if (safeSearch != null) {
            orders = orderRepository
                    .findByOrderReferenceContainingIgnoreCaseOrCustomerNameContainingIgnoreCaseOrCityContainingIgnoreCaseOrderByCreatedAtDesc(
                            safeSearch, safeSearch, safeSearch);
        } else {
            orders = orderRepository.findAllByOrderByCreatedAtDesc();
        }
        return orders.stream().map(OrderResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderById(Long id) {
        return orderRepository.findById(id)
                .map(OrderResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found: " + id));
    }

    @Transactional(readOnly = true)
    public OrderResponse getOrderByReference(String reference) {
        return orderRepository.findByOrderReference(reference)
                .map(OrderResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Order not found with reference: " + reference));
    }

    @Transactional(readOnly = true)
    public DashboardResponse getDashboardStats() {
        long total = orderRepository.count();
        long placed = orderRepository.countByStatus(OrderStatus.PLACED);
        long packed = orderRepository.countByStatus(OrderStatus.PACKED);
        long shipped = orderRepository.countByStatus(OrderStatus.SHIPPED);
        long cancelled = orderRepository.countByStatus(OrderStatus.CANCELLED);
        long totalProducts = productRepository.count();
        Long totalStockRaw = productRepository.totalStock();
        long totalStock = totalStockRaw != null ? totalStockRaw : 0L;
        long lowStock = productRepository.countLowStock();
        long outOfStock = productRepository.countOutOfStock();

        List<OrderResponse> recent = orderRepository.findTop10Recent()
                .stream().map(OrderResponse::from).toList();

        return new DashboardResponse(total, placed, packed, shipped, cancelled,
                totalProducts, totalStock, lowStock, outOfStock, recent);
    }

    // ─── Helpers ─────────────────────────────────────────────────────────────

    private void validateRequest(CreateOrderRequest request) {
        if (request.items() == null || request.items().isEmpty()) {
            throw new IllegalArgumentException("Order must contain at least one item.");
        }
        for (var item : request.items()) {
            if (item.productId() == null) {
                throw new IllegalArgumentException("Product ID cannot be null.");
            }
            if (item.quantity() <= 0) {
                throw new IllegalArgumentException(
                        "Quantity must be at least 1 for product ID: " + item.productId());
            }
        }
    }

    private void validateTransition(OrderStatus current, OrderStatus next) {
        boolean valid = switch (current) {
            case PLACED  -> next == OrderStatus.PACKED;
            case PACKED  -> next == OrderStatus.SHIPPED;
            case SHIPPED, CANCELLED -> false;
        };
        if (!valid) {
            throw new InvalidOrderStateException(
                    "Cannot transition from " + current + " to " + next +
                    ". Allowed transitions: PLACED→PACKED, PACKED→SHIPPED.");
        }
    }

    private OrderStatus parseStatus(String status) {
        if (status == null || status.isBlank()) return null;
        try {
            return OrderStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid status value: " + status);
        }
    }

    private String generateReference() {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        String random = String.format("%04d", new Random().nextInt(10000));
        return "ORD-" + timestamp.substring(2) + "-" + random;
    }
}
