package com.orderflow.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.orderflow.dto.CreateOrderRequest;
import com.orderflow.dto.UpdateStatusRequest;
import com.orderflow.entity.OrderStatus;
import com.orderflow.entity.Product;
import com.orderflow.repository.OrderRepository;
import com.orderflow.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.math.BigDecimal;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@DisplayName("Order API Integration Tests (H2)")
class OrderControllerIntegrationTest {

    @Autowired MockMvc mockMvc;
    @Autowired ObjectMapper objectMapper;
    @Autowired ProductRepository productRepository;
    @Autowired OrderRepository orderRepository;

    private Long productAId;
    private Long productBId;

    // Helper to build a valid CreateOrderRequest with customer info
    private CreateOrderRequest req(List<CreateOrderRequest.OrderItemRequest> items) {
        return new CreateOrderRequest(
                "Integration Test Customer", "9876543210", "it@example.com",
                "456 Integration Avenue", null, "Pune", "Maharashtra", "411001",
                null,
                items
        );
    }

    @BeforeEach
    void setUp() {
        orderRepository.deleteAll();
        productRepository.deleteAll();

        Product a = productRepository.save(Product.builder()
                .name("Test Mug").sku("TEST-MUG-001")
                .price(new BigDecimal("450.00")).stockQuantity(5)
                .description("Test mug").imageUrl("https://example.com/mug.jpg").build());

        Product b = productRepository.save(Product.builder()
                .name("Test Bottle").sku("TEST-BOT-002")
                .price(new BigDecimal("650.00")).stockQuantity(0)
                .description("Test bottle").imageUrl("https://example.com/bottle.jpg").build());

        productAId = a.getId();
        productBId = b.getId();
    }

    @Test
    @DisplayName("IT1: POST /api/orders — 201 success, stock deducted, customer info saved")
    void createOrder_success() throws Exception {
        CreateOrderRequest req = req(List.of(new CreateOrderRequest.OrderItemRequest(productAId, 2)));

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.status").value("PLACED"))
                .andExpect(jsonPath("$.totalAmount").value(900.00))
                .andExpect(jsonPath("$.customerName").value("Integration Test Customer"))
                .andExpect(jsonPath("$.city").value("Pune"));

        Product updated = productRepository.findById(productAId).orElseThrow();
        assertThat(updated.getStockQuantity()).isEqualTo(3);
    }

    @Test
    @DisplayName("IT2: POST /api/orders — 400 insufficient stock, no stock deducted")
    void createOrder_insufficientStock() throws Exception {
        CreateOrderRequest req = req(List.of(
                new CreateOrderRequest.OrderItemRequest(productAId, 2),
                new CreateOrderRequest.OrderItemRequest(productBId, 1)
        ));

        mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.message").exists());

        assertThat(productRepository.findById(productAId).orElseThrow().getStockQuantity()).isEqualTo(5);
        assertThat(productRepository.findById(productBId).orElseThrow().getStockQuantity()).isEqualTo(0);
        assertThat(orderRepository.count()).isEqualTo(0);
    }

    @Test
    @DisplayName("IT3: PATCH /api/orders/{id}/status — PLACED→SHIPPED rejected (400)")
    void invalidTransition_placedToShipped() throws Exception {
        CreateOrderRequest req = req(List.of(new CreateOrderRequest.OrderItemRequest(productAId, 1)));
        MvcResult result = mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated()).andReturn();

        String json = result.getResponse().getContentAsString();
        Long orderId = objectMapper.readTree(json).get("id").asLong();

        mockMvc.perform(patch("/api/orders/" + orderId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateStatusRequest(OrderStatus.SHIPPED))))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("IT4: Valid transitions PLACED→PACKED→SHIPPED succeed")
    void validTransitions_success() throws Exception {
        CreateOrderRequest req = req(List.of(new CreateOrderRequest.OrderItemRequest(productAId, 1)));
        MvcResult result = mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated()).andReturn();

        Long orderId = objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();

        mockMvc.perform(patch("/api/orders/" + orderId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateStatusRequest(OrderStatus.PACKED))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("PACKED"));

        mockMvc.perform(patch("/api/orders/" + orderId + "/status")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(new UpdateStatusRequest(OrderStatus.SHIPPED))))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("SHIPPED"));
    }

    @Test
    @DisplayName("IT5: Cancellation restores stock, repeated cancellation rejected")
    void cancellation_restoresStock_repeatedRejected() throws Exception {
        CreateOrderRequest req = req(List.of(new CreateOrderRequest.OrderItemRequest(productAId, 2)));
        MvcResult result = mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated()).andReturn();

        Long orderId = objectMapper.readTree(result.getResponse().getContentAsString()).get("id").asLong();

        // Stock deducted: 5 - 2 = 3
        assertThat(productRepository.findById(productAId).orElseThrow().getStockQuantity()).isEqualTo(3);

        // Cancel
        mockMvc.perform(post("/api/orders/" + orderId + "/cancel"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("CANCELLED"));

        // Stock restored: 3 + 2 = 5
        assertThat(productRepository.findById(productAId).orElseThrow().getStockQuantity()).isEqualTo(5);

        // Repeated cancellation must be rejected
        mockMvc.perform(post("/api/orders/" + orderId + "/cancel"))
                .andExpect(status().isBadRequest());

        // Stock unchanged
        assertThat(productRepository.findById(productAId).orElseThrow().getStockQuantity()).isEqualTo(5);
    }

    @Test
    @DisplayName("IT6: GET /api/orders — search by reference works")
    void searchOrders_byReference() throws Exception {
        CreateOrderRequest req = req(List.of(new CreateOrderRequest.OrderItemRequest(productAId, 1)));
        MvcResult result = mockMvc.perform(post("/api/orders")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated()).andReturn();

        String ref = objectMapper.readTree(result.getResponse().getContentAsString())
                .get("orderReference").asText();

        mockMvc.perform(get("/api/orders").param("ref", ref.substring(0, 6)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].orderReference").value(ref));
    }

    @Test
    @DisplayName("IT7: GET /api/dashboard/stats — returns real data")
    void dashboardStats_returnsRealData() throws Exception {
        mockMvc.perform(get("/api/dashboard/stats"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalProducts").value(2));
    }
}
