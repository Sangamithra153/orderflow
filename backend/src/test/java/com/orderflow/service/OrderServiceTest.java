package com.orderflow.service;

import com.orderflow.dto.CreateOrderRequest;
import com.orderflow.dto.OrderResponse;
import com.orderflow.dto.UpdateStatusRequest;
import com.orderflow.entity.Order;
import com.orderflow.entity.OrderItem;
import com.orderflow.entity.OrderStatus;
import com.orderflow.entity.Product;
import com.orderflow.exception.InsufficientStockException;
import com.orderflow.exception.InvalidOrderStateException;
import com.orderflow.exception.ResourceNotFoundException;
import com.orderflow.repository.OrderItemRepository;
import com.orderflow.repository.OperationalActivityRepository;
import com.orderflow.repository.OrderRepository;
import com.orderflow.repository.ProductRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@DisplayName("OrderService Unit Tests")
class OrderServiceTest {

    @Mock private OrderRepository orderRepository;
    @Mock private ProductRepository productRepository;
    @Mock private OrderItemRepository orderItemRepository;
    @Mock private OperationalActivityRepository activityRepository;

    @InjectMocks private OrderService orderService;

    private Product productA;
    private Product productB;

    // Helper to build a valid CreateOrderRequest with customer info
    private CreateOrderRequest req(List<CreateOrderRequest.OrderItemRequest> items) {
        return new CreateOrderRequest(
                "Test Customer", "9876543210", "test@example.com",
                "123 Test Street", "Apt 4B", "Mumbai", "Maharashtra", "400001",
                "No special instructions",
                items
        );
    }

    @BeforeEach
    void setUp() {
        productA = Product.builder()
                .id(1L).name("Coffee Mug").sku("MUG-001")
                .price(new BigDecimal("450.00")).stockQuantity(5).build();

        productB = Product.builder()
                .id(2L).name("Water Bottle").sku("BOT-002")
                .price(new BigDecimal("650.00")).stockQuantity(0).build();
    }

    // ─── Test 1: Successful order placement ──────────────────────────────────

    @Test
    @DisplayName("T1: Successful order deducts stock correctly")
    void successfulOrder_deductsStock() {
        CreateOrderRequest request = req(List.of(new CreateOrderRequest.OrderItemRequest(1L, 2)));

        when(productRepository.findAllByIdWithLock(List.of(1L))).thenReturn(List.of(productA));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> {
            Order o = inv.getArgument(0);
            o.setId(10L);
            if (o.getOrderItems() == null) o.setOrderItems(new ArrayList<>());
            return o;
        });
        when(orderItemRepository.saveAll(anyList())).thenReturn(List.of());

        OrderResponse response = orderService.createOrder(request);

        assertThat(productA.getStockQuantity()).isEqualTo(3); // 5 - 2
        assertThat(response.totalAmount()).isEqualByComparingTo("900.00");
        assertThat(response.status()).isEqualTo(OrderStatus.PLACED);
        assertThat(response.customerName()).isEqualTo("Test Customer");
        verify(productRepository, times(1)).save(productA);
    }

    // ─── Test 2: Insufficient stock rejects the whole order ──────────────────

    @Test
    @DisplayName("T2: Insufficient stock rejects entire order — no stock deducted")
    void insufficientStock_rejectsEntireOrder() {
        CreateOrderRequest request = req(List.of(
                new CreateOrderRequest.OrderItemRequest(1L, 2),
                new CreateOrderRequest.OrderItemRequest(2L, 1)
        ));

        when(productRepository.findAllByIdWithLock(List.of(1L, 2L)))
                .thenReturn(List.of(productA, productB));

        assertThatThrownBy(() -> orderService.createOrder(request))
                .isInstanceOf(InsufficientStockException.class)
                .hasMessageContaining("Water Bottle");

        // Stock must NOT have been deducted from either product
        assertThat(productA.getStockQuantity()).isEqualTo(5);
        assertThat(productB.getStockQuantity()).isEqualTo(0);
        verify(orderRepository, never()).save(any());
    }

    // ─── Test 3: Multi-product failure rolls back all stock ──────────────────

    @Test
    @DisplayName("T3: Multi-product failure does not partially deduct stock")
    void multiProductFailure_noPartialDeduction() {
        Product productC = Product.builder()
                .id(3L).name("Notebook").sku("NOTE-005")
                .price(new BigDecimal("250.00")).stockQuantity(1).build();

        CreateOrderRequest request = req(List.of(
                new CreateOrderRequest.OrderItemRequest(1L, 2), // OK
                new CreateOrderRequest.OrderItemRequest(2L, 1), // FAIL (stock=0)
                new CreateOrderRequest.OrderItemRequest(3L, 1)  // OK
        ));

        when(productRepository.findAllByIdWithLock(List.of(1L, 2L, 3L)))
                .thenReturn(List.of(productA, productB, productC));

        assertThatThrownBy(() -> orderService.createOrder(request))
                .isInstanceOf(InsufficientStockException.class);

        assertThat(productA.getStockQuantity()).isEqualTo(5);
        assertThat(productB.getStockQuantity()).isEqualTo(0);
        assertThat(productC.getStockQuantity()).isEqualTo(1);
        verify(productRepository, never()).save(any());
    }

    // ─── Test 4: Cancellation restores stock ─────────────────────────────────

    @Test
    @DisplayName("T4: Cancellation restores stock exactly once")
    void cancellation_restoresStock() {
        OrderItem item = OrderItem.builder()
                .id(1L).product(productA).quantity(2)
                .productNameSnapshot("Coffee Mug").skuSnapshot("MUG-001")
                .unitPrice(new BigDecimal("450.00"))
                .subtotal(new BigDecimal("900.00")).build();

        Order order = Order.builder()
                .id(10L).orderReference("ORD-001").status(OrderStatus.PLACED)
                .totalAmount(new BigDecimal("900.00"))
                .customerName("Test Customer").phoneNumber("9876543210")
                .city("Mumbai").state("Maharashtra").pinCode("400001")
                .addressLine1("123 Test St")
                .orderItems(new ArrayList<>(List.of(item))).build();
        item.setOrder(order);
        productA.setStockQuantity(3); // After order placement

        when(orderRepository.findByIdWithLock(10L)).thenReturn(Optional.of(order));
        when(productRepository.findAllByIdWithLock(List.of(1L))).thenReturn(List.of(productA));
        when(orderRepository.save(any(Order.class))).thenAnswer(inv -> inv.getArgument(0));

        OrderResponse response = orderService.cancelOrder(10L);

        assertThat(productA.getStockQuantity()).isEqualTo(5); // Restored: 3 + 2
        assertThat(response.status()).isEqualTo(OrderStatus.CANCELLED);
    }

    // ─── Test 5: Repeated cancellation rejected ───────────────────────────────

    @Test
    @DisplayName("T5: Repeated cancellation is rejected — stock not changed again")
    void repeatedCancellation_rejected() {
        Order order = Order.builder()
                .id(10L).orderReference("ORD-001").status(OrderStatus.CANCELLED)
                .totalAmount(new BigDecimal("900.00"))
                .customerName("Test Customer").phoneNumber("9876543210")
                .city("Mumbai").state("Maharashtra").pinCode("400001")
                .addressLine1("123 Test St")
                .orderItems(new ArrayList<>()).build();

        when(orderRepository.findByIdWithLock(10L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.cancelOrder(10L))
                .isInstanceOf(InvalidOrderStateException.class)
                .hasMessageContaining("already CANCELLED");

        verify(productRepository, never()).findAllByIdWithLock(any());
        verify(productRepository, never()).save(any());
    }

    // ─── Test 6: Invalid state transitions ───────────────────────────────────

    @Test
    @DisplayName("T6: PLACED → SHIPPED transition is rejected")
    void invalidTransition_placedToShipped() {
        Order order = Order.builder()
                .id(10L).status(OrderStatus.PLACED)
                .orderItems(new ArrayList<>()).build();

        when(orderRepository.findById(10L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() ->
                orderService.updateStatus(10L, new UpdateStatusRequest(OrderStatus.SHIPPED)))
                .isInstanceOf(InvalidOrderStateException.class)
                .hasMessageContaining("PLACED")
                .hasMessageContaining("SHIPPED");
    }

    @Test
    @DisplayName("T6b: SHIPPED → CANCELLED transition is rejected")
    void invalidTransition_shippedToCancelled() {
        Order order = Order.builder()
                .id(10L).status(OrderStatus.SHIPPED)
                .orderItems(new ArrayList<>()).build();

        when(orderRepository.findByIdWithLock(10L)).thenReturn(Optional.of(order));

        assertThatThrownBy(() -> orderService.cancelOrder(10L))
                .isInstanceOf(InvalidOrderStateException.class)
                .hasMessageContaining("SHIPPED");
    }

    // ─── Test 7: Valid transitions PLACED → PACKED → SHIPPED ─────────────────

    @Test
    @DisplayName("T7: Valid PLACED → PACKED transition succeeds")
    void validTransition_placedToPacked() {
        Order order = Order.builder()
                .id(10L).status(OrderStatus.PLACED)
                .orderItems(new ArrayList<>()).build();

        when(orderRepository.findById(10L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        OrderResponse resp = orderService.updateStatus(10L, new UpdateStatusRequest(OrderStatus.PACKED));
        assertThat(resp.status()).isEqualTo(OrderStatus.PACKED);
    }

    @Test
    @DisplayName("T7b: Valid PACKED → SHIPPED transition succeeds")
    void validTransition_packedToShipped() {
        Order order = Order.builder()
                .id(10L).status(OrderStatus.PACKED)
                .orderItems(new ArrayList<>()).build();

        when(orderRepository.findById(10L)).thenReturn(Optional.of(order));
        when(orderRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

        OrderResponse resp = orderService.updateStatus(10L, new UpdateStatusRequest(OrderStatus.SHIPPED));
        assertThat(resp.status()).isEqualTo(OrderStatus.SHIPPED);
    }

    // ─── Test 8: Empty order rejected ────────────────────────────────────────

    @Test
    @DisplayName("T8: Empty item list is rejected with IllegalArgumentException")
    void emptyOrder_rejected() {
        CreateOrderRequest request = req(List.of());
        assertThatThrownBy(() -> orderService.createOrder(request))
                .isInstanceOf(IllegalArgumentException.class);
    }

    // ─── Test 9: Zero/negative quantity rejected ──────────────────────────────

    @Test
    @DisplayName("T9: Zero quantity is rejected")
    void zeroQuantity_rejected() {
        CreateOrderRequest request = req(
                List.of(new CreateOrderRequest.OrderItemRequest(1L, 0)));
        assertThatThrownBy(() -> orderService.createOrder(request))
                .isInstanceOf(IllegalArgumentException.class)
                .hasMessageContaining("Quantity");
    }
}
