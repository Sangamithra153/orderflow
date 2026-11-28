package com.orderflow.controller;

import com.orderflow.dto.AnalyticsOverviewResponse;
import com.orderflow.dto.OrderResponse;
import com.orderflow.dto.ProductResponse;
import com.orderflow.service.AnalyticsService;
import com.orderflow.service.OrderService;
import com.orderflow.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

@RestController
@RequestMapping("/api/export")
@RequiredArgsConstructor
public class ExportController {

    private final OrderService orderService;
    private final ProductService productService;
    private final AnalyticsService analyticsService;

    @GetMapping("/orders")
    public ResponseEntity<byte[]> exportOrders(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search) {

        List<OrderResponse> orders = orderService.getOrders(status, search);

        StringBuilder sb = new StringBuilder();
        sb.append("Order Reference,Order Date,Customer Name,Customer Phone,Total Amount,Order Status\n");

        DateTimeFormatter dtf = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");

        for (OrderResponse o : orders) {
            sb.append(escapeCsv(o.orderReference())).append(",");
            sb.append(escapeCsv(o.createdAt() != null ? o.createdAt().format(dtf) : "")).append(",");
            sb.append(escapeCsv(o.customerName() != null ? o.customerName() : "")).append(",");
            sb.append(escapeCsv(o.phoneNumber() != null ? o.phoneNumber() : "")).append(",");
            sb.append(o.totalAmount() != null ? o.totalAmount().toPlainString() : "0.00").append(",");
            sb.append(escapeCsv(o.status() != null ? o.status().name() : "")).append("\n");
        }

        String filename = "orders_export_" + LocalDate.now() + ".csv";
        return buildCsvResponse(sb.toString(), filename);
    }

    @GetMapping("/inventory")
    public ResponseEntity<byte[]> exportInventory() {
        List<ProductResponse> products = productService.getInventory();

        StringBuilder sb = new StringBuilder();
        sb.append("Product Name,SKU,Category,Unit Price,Current Stock,Stock Status\n");

        for (ProductResponse p : products) {
            String status = p.stockQuantity() == 0 ? "Out of Stock" : (p.stockQuantity() <= 5 ? "Low Stock" : "In Stock");
            sb.append(escapeCsv(p.name())).append(",");
            sb.append(escapeCsv(p.sku())).append(",");
            sb.append(escapeCsv("Commerce / Retail")).append(",");
            sb.append(p.price() != null ? p.price().toPlainString() : "0.00").append(",");
            sb.append(p.stockQuantity()).append(",");
            sb.append(escapeCsv(status)).append("\n");
        }

        String filename = "inventory_export_" + LocalDate.now() + ".csv";
        return buildCsvResponse(sb.toString(), filename);
    }

    @GetMapping("/analytics")
    public ResponseEntity<byte[]> exportAnalytics() {
        AnalyticsOverviewResponse a = analyticsService.getOverview();

        StringBuilder sb = new StringBuilder();
        sb.append("OrderFlow Analytics Report - Generated: ").append(LocalDate.now()).append("\n\n");

        sb.append("Metric,Value\n");
        sb.append("Total Revenue,").append(a.totalRevenue() != null ? a.totalRevenue().toPlainString() : "0.00").append("\n");
        sb.append("Total Orders,").append(a.totalOrders()).append("\n");
        sb.append("Average Order Value,").append(a.averageOrderValue() != null ? a.averageOrderValue().toPlainString() : "0.00").append("\n");
        sb.append("Total Units Sold,").append(a.totalUnitsSold()).append("\n");
        sb.append("Cancellation Rate,").append(a.cancellationRate()).append("%\n");
        sb.append("Cancelled Orders,").append(a.cancelledOrdersCount()).append("\n\n");

        sb.append("Top Selling Products\n");
        sb.append("Product Name,SKU,Units Sold,Revenue\n");
        if (a.topProducts() != null) {
            for (var p : a.topProducts()) {
                sb.append(escapeCsv(p.name())).append(",");
                sb.append(escapeCsv(p.sku())).append(",");
                sb.append(p.unitsSold()).append(",");
                sb.append(p.revenue() != null ? p.revenue().toPlainString() : "0.00").append("\n");
            }
        }

        String filename = "analytics_report_" + LocalDate.now() + ".csv";
        return buildCsvResponse(sb.toString(), filename);
    }

    private ResponseEntity<byte[]> buildCsvResponse(String content, String filename) {
        byte[] bytes = content.getBytes(java.nio.charset.StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + filename + "\"")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(bytes);
    }

    private String escapeCsv(String value) {
        if (value == null) return "";
        if (value.contains(",") || value.contains("\"") || value.contains("\n") || value.contains("\r")) {
            return "\"" + value.replace("\"", "\"\"") + "\"";
        }
        return value;
    }
}
