package com.orderflow.service;

import com.orderflow.dto.InventoryInsightsResponse;
import com.orderflow.dto.ProductResponse;
import com.orderflow.dto.RestockRecommendationResponse;
import com.orderflow.entity.Product;
import com.orderflow.exception.ResourceNotFoundException;
import com.orderflow.repository.ProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ProductService {

    private final ProductRepository productRepository;

    public List<ProductResponse> getAllProducts() {
        return productRepository.findAll().stream()
                .map(ProductResponse::from)
                .toList();
    }

    public ProductResponse getProductById(Long id) {
        return productRepository.findById(id)
                .map(ProductResponse::from)
                .orElseThrow(() -> new ResourceNotFoundException("Product not found with id: " + id));
    }

    public List<ProductResponse> searchProducts(String query) {
        if (query == null || query.isBlank()) {
            return getAllProducts();
        }
        return productRepository.searchByNameOrSku(query.trim()).stream()
                .map(ProductResponse::from)
                .toList();
    }

    public List<ProductResponse> getInventory() {
        return productRepository.findAll().stream()
                .sorted((a, b) -> a.getName().compareToIgnoreCase(b.getName()))
                .map(ProductResponse::from)
                .toList();
    }

    public InventoryInsightsResponse getInventoryInsights(int reorderTarget, int lowStockThreshold) {
        int target = reorderTarget > 0 ? reorderTarget : 20;
        int threshold = lowStockThreshold >= 0 ? lowStockThreshold : 5;

        List<Product> products = productRepository.findAll();

        long healthyCount = 0;
        long lowStockCount = 0;
        long oosCount = 0;
        long totalUnits = 0;
        BigDecimal totalValue = BigDecimal.ZERO;
        List<RestockRecommendationResponse> recommendations = new ArrayList<>();

        for (Product p : products) {
            int stock = p.getStockQuantity();
            totalUnits += stock;
            if (p.getPrice() != null) {
                totalValue = totalValue.add(p.getPrice().multiply(BigDecimal.valueOf(stock)));
            }

            String classification;
            if (stock == 0) {
                classification = "OUT_OF_STOCK";
                oosCount++;
            } else if (stock <= threshold) {
                classification = "LOW_STOCK";
                lowStockCount++;
            } else {
                classification = "HEALTHY";
                healthyCount++;
            }

            // If stock is below the reorder target, generate a recommendation
            if (stock < target) {
                int suggestedQuantity = target - stock;
                BigDecimal cost = p.getPrice() != null ? p.getPrice().multiply(BigDecimal.valueOf(suggestedQuantity)) : BigDecimal.ZERO;
                recommendations.add(new RestockRecommendationResponse(
                        p.getId(),
                        p.getName(),
                        p.getSku(),
                        stock,
                        classification,
                        target,
                        suggestedQuantity,
                        p.getPrice() != null ? p.getPrice() : BigDecimal.ZERO,
                        cost,
                        p.getImageUrl() != null ? p.getImageUrl() : ""
                ));
            }
        }

        // Sort recommendations: OUT_OF_STOCK first, then LOW_STOCK, then by suggestedRestockQuantity descending
        recommendations.sort(Comparator
                .comparingInt((RestockRecommendationResponse r) -> "OUT_OF_STOCK".equals(r.stockStatus()) ? 0 : ("LOW_STOCK".equals(r.stockStatus()) ? 1 : 2))
                .thenComparing((RestockRecommendationResponse r) -> -r.suggestedRestockQuantity()));

        return new InventoryInsightsResponse(
                products.size(),
                healthyCount,
                lowStockCount,
                oosCount,
                totalUnits,
                target,
                threshold,
                totalValue,
                recommendations
        );
    }
}

