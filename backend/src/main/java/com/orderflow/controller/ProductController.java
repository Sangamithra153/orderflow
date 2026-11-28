package com.orderflow.controller;

import com.orderflow.dto.ProductResponse;
import com.orderflow.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/products")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    @GetMapping
    public ResponseEntity<List<ProductResponse>> getAll(
            @RequestParam(required = false) String search) {
        if (search != null && !search.isBlank()) {
            return ResponseEntity.ok(productService.searchProducts(search));
        }
        return ResponseEntity.ok(productService.getAllProducts());
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProductResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(productService.getProductById(id));
    }

    @GetMapping("/inventory")
    public ResponseEntity<List<ProductResponse>> getInventory() {
        return ResponseEntity.ok(productService.getInventory());
    }

    @GetMapping("/inventory/recommendations")
    public ResponseEntity<com.orderflow.dto.InventoryInsightsResponse> getRestockRecommendations(
            @RequestParam(defaultValue = "20") int reorderTarget,
            @RequestParam(defaultValue = "5") int lowStockThreshold) {
        return ResponseEntity.ok(productService.getInventoryInsights(reorderTarget, lowStockThreshold));
    }
}
