package com.orderflow.controller;

import com.orderflow.dto.*;
import com.orderflow.service.OrderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/orders")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;
    private final com.orderflow.config.DataInitializer dataInitializer;

    @PostMapping("/seed")
    public ResponseEntity<String> seedOrders() {
        dataInitializer.seedOrders();
        return ResponseEntity.ok("Successfully seeded orders");
    }

    @GetMapping("/seed")
    public ResponseEntity<String> seedOrdersGet() {
        dataInitializer.seedOrders();
        return ResponseEntity.ok("Successfully seeded orders");
    }

    @PostMapping
    public ResponseEntity<OrderResponse> createOrder(@Valid @RequestBody CreateOrderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(orderService.createOrder(request));
    }

    @GetMapping
    public ResponseEntity<List<OrderResponse>> getOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String ref) {
        return ResponseEntity.ok(orderService.getOrders(status, ref));
    }

    @GetMapping("/{id}")
    public ResponseEntity<OrderResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.getOrderById(id));
    }

    @GetMapping("/reference/{reference}")
    public ResponseEntity<OrderResponse> getByReference(@PathVariable String reference) {
        return ResponseEntity.ok(orderService.getOrderByReference(reference));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<OrderResponse> updateStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateStatusRequest request) {
        return ResponseEntity.ok(orderService.updateStatus(id, request));
    }

    @PostMapping("/{id}/cancel")
    public ResponseEntity<OrderResponse> cancelOrder(@PathVariable Long id) {
        return ResponseEntity.ok(orderService.cancelOrder(id));
    }
}
