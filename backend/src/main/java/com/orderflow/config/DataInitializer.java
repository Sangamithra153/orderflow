package com.orderflow.config;

import com.orderflow.entity.*;
import com.orderflow.repository.OperationalActivityRepository;
import com.orderflow.repository.OrderRepository;
import com.orderflow.repository.ProductRepository;
import com.orderflow.repository.StaffRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final ProductRepository productRepository;
    private final StaffRepository staffRepository;
    private final OrderRepository orderRepository;
    private final OperationalActivityRepository activityRepository;

    @Override
    public void run(String... args) {
        seedProducts();
        seedStaff();
        seedOrders();
        seedInitialActivities();
    }

    private void seedInitialActivities() {
        if (activityRepository.count() > 0) {
            return;
        }

        List<Order> existingOrders = orderRepository.findAll();
        for (Order order : existingOrders) {
            String ref = order.getOrderReference();
            activityRepository.save(OperationalActivity.builder()
                    .type(ActivityType.ORDER_CREATED)
                    .title("New Order Placed")
                    .description("Order " + ref + " created for " + order.getCustomerName() + " (₹" + order.getTotalAmount() + ")")
                    .reference(ref)
                    .createdAt(order.getCreatedAt() != null ? order.getCreatedAt() : LocalDateTime.now())
                    .build());

            activityRepository.save(OperationalActivity.builder()
                    .type(ActivityType.STOCK_DEDUCTED)
                    .title("Product Stock Reduced")
                    .description("Stock deducted for items in order " + ref)
                    .reference(ref)
                    .createdAt(order.getCreatedAt() != null ? order.getCreatedAt() : LocalDateTime.now())
                    .build());

            if (order.getStatus() == OrderStatus.PACKED || order.getStatus() == OrderStatus.SHIPPED) {
                activityRepository.save(OperationalActivity.builder()
                        .type(ActivityType.ORDER_PACKED)
                        .title("Order Packed")
                        .description("Order " + ref + " packed and staged for delivery")
                        .reference(ref)
                        .createdAt(order.getUpdatedAt() != null ? order.getUpdatedAt() : LocalDateTime.now())
                        .build());
            }

            if (order.getStatus() == OrderStatus.SHIPPED) {
                activityRepository.save(OperationalActivity.builder()
                        .type(ActivityType.ORDER_SHIPPED)
                        .title("Order Shipped")
                        .description("Order " + ref + " dispatched to " + order.getCity() + ", " + order.getState())
                        .reference(ref)
                        .createdAt(order.getUpdatedAt() != null ? order.getUpdatedAt() : LocalDateTime.now())
                        .build());
            }

            if (order.getStatus() == OrderStatus.CANCELLED) {
                activityRepository.save(OperationalActivity.builder()
                        .type(ActivityType.ORDER_CANCELLED)
                        .title("Order Cancelled")
                        .description("Order " + ref + " cancelled")
                        .reference(ref)
                        .createdAt(order.getUpdatedAt() != null ? order.getUpdatedAt() : LocalDateTime.now())
                        .build());

                activityRepository.save(OperationalActivity.builder()
                        .type(ActivityType.STOCK_RESTORED)
                        .title("Product Stock Restored")
                        .description("Stock restored for items in cancelled order " + ref)
                        .reference(ref)
                        .createdAt(order.getUpdatedAt() != null ? order.getUpdatedAt() : LocalDateTime.now())
                        .build());
            }
        }
        log.info("DataInitializer: backfilled operational activities for {} existing orders.", existingOrders.size());
    }

    private void seedProducts() {
        List<SeedProduct> seeds = List.of(
            new SeedProduct("Ceramic Coffee Mug", "MUG-001",
                "Hand-thrown ceramic mug with a sturdy handle and smooth matte glaze. Perfect for morning rituals.",
                new BigDecimal("450.00"), 15,
                "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=800&q=80"),
            new SeedProduct("Classic Water Bottle", "BOT-002",
                "Double-walled stainless steel bottle keeping drinks cold for 24 hours or hot for 12 hours.",
                new BigDecimal("650.00"), 10,
                "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&q=80"),
            new SeedProduct("Cotton Tote Bag", "BAG-003",
                "Heavyweight organic cotton tote with reinforced handles. Fits a full day's shopping.",
                new BigDecimal("350.00"), 8,
                "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80"),
            new SeedProduct("Desk Organizer", "ORG-004",
                "Modular bamboo desk organizer with compartments for pens, notes, and small accessories.",
                new BigDecimal("550.00"), 5,
                "https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=800&q=80"),
            new SeedProduct("Premium Notebook", "NOTE-005",
                "200-page lay-flat notebook with dot-grid pages, cream paper, and a soft-touch linen cover.",
                new BigDecimal("250.00"), 20,
                "https://images.unsplash.com/photo-1531346878377-a5be20888e57?w=800&q=80"),
            new SeedProduct("Wireless Speaker", "SPEAK-006",
                "Compact wireless speaker with 360-degree sound, 10-hour battery, and an earthy fabric finish.",
                new BigDecimal("1499.00"), 0,
                "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&q=80")
        );

        int seeded = 0;
        for (SeedProduct s : seeds) {
            if (!productRepository.existsBySku(s.sku())) {
                productRepository.save(Product.builder()
                        .name(s.name())
                        .sku(s.sku())
                        .description(s.description())
                        .price(s.price())
                        .stockQuantity(s.stock())
                        .imageUrl(s.imageUrl())
                        .build());
                seeded++;
                log.info("Seeded product: {} ({})", s.name(), s.sku());
            } else {
                log.debug("Product already exists, skipping: {}", s.sku());
            }
        }
        if (seeded > 0) {
            log.info("DataInitializer: seeded {} new products.", seeded);
        } else {
            log.info("DataInitializer: all products already present, no seeding needed.");
        }
    }

    private void seedStaff() {
        List<SeedStaff> staffList = List.of(
            // Store Manager (Approved)
            new SeedStaff("Sunita Rao", "manager@orderflow.com", "manager123",
                    "STORE_MANAGER", "Bengaluru Hub", StaffStatus.APPROVED, "System Admin"),

            // Store Operations Staff (Approved)
            new SeedStaff("Aarav Patel", "staff@orderflow.com", "password123",
                    "STORE_OPERATIONS", "Mumbai Flagship", StaffStatus.APPROVED, "Sunita Rao"),

            // Fulfilment Lead (Approved)
            new SeedStaff("Vikram Malhotra", "fulfilment@orderflow.com", "ship123",
                    "FULFILMENT_LEAD", "Delhi Central", StaffStatus.APPROVED, "Sunita Rao"),

            // New Staff Registration (Pending Manager Approval)
            new SeedStaff("Rohan Verma", "rohan.verma@orderflow.com", "password123",
                    "STORE_ASSOCIATE", "Mumbai Flagship", StaffStatus.PENDING_APPROVAL, null)
        );

        int count = 0;
        for (SeedStaff s : staffList) {
            if (!staffRepository.existsByEmail(s.email())) {
                staffRepository.save(Staff.builder()
                        .name(s.name())
                        .email(s.email())
                        .password(s.password())
                        .role(s.role())
                        .storeLocation(s.storeLocation())
                        .status(s.status())
                        .approvedBy(s.approvedBy())
                        .approvedAt(s.status() == StaffStatus.APPROVED ? LocalDateTime.now() : null)
                        .build());
                count++;
                log.info("Seeded staff user: {} ({}) - Status: {}", s.name(), s.email(), s.status());
            }
        }
        if (count > 0) {
            log.info("DataInitializer: seeded {} staff users.", count);
        }
    }

    private record SeedProduct(String name, String sku, String description,
                                BigDecimal price, int stock, String imageUrl) {}

    private record SeedStaff(String name, String email, String password,
                             String role, String storeLocation, StaffStatus status, String approvedBy) {}

    private record SeedItem(Product product, int quantity) {}

    public void seedOrders() {
        if (orderRepository.count() > 0) {
            log.info("DataInitializer: orders already present ({} orders), skipping order seed.", orderRepository.count());
            return;
        }

        Product mug = productRepository.findBySku("MUG-001").orElse(null);
        Product bottle = productRepository.findBySku("BOT-002").orElse(null);
        Product tote = productRepository.findBySku("BAG-003").orElse(null);
        Product organizer = productRepository.findBySku("ORG-004").orElse(null);
        Product notebook = productRepository.findBySku("NOTE-005").orElse(null);

        if (mug == null || bottle == null || tote == null || organizer == null || notebook == null) {
            log.warn("DataInitializer: cannot seed orders because some products are missing.");
            return;
        }

        LocalDateTime now = LocalDateTime.now();

        // 1. Order 1 - PLACED (Priya Sharma, Bengaluru)
        createSingleOrder("ORD-241128-1001", OrderStatus.PLACED,
                "Priya Sharma", "9876543210", "priya.sharma@example.com",
                "Flat 402, Green Glen Layout, Bellandur", "Near EcoSpace Tech Park",
                "Bengaluru", "Karnataka", "560103", "Please call before delivery",
                now.minusHours(4),
                List.of(new SeedItem(mug, 2)));

        // 2. Order 2 - PLACED (Aarav Mehta, Mumbai)
        createSingleOrder("ORD-241128-1002", OrderStatus.PLACED,
                "Aarav Mehta", "9823456781", "aarav.mehta@example.com",
                "12B Sea Face Road, Worli", "Opposite Coast Guard HQ",
                "Mumbai", "Maharashtra", "400018", "Leave package at security desk",
                now.minusHours(3),
                List.of(new SeedItem(organizer, 1), new SeedItem(tote, 1)));

        // 3. Order 3 - PACKED (Rohan Gupta, Delhi)
        createSingleOrder("ORD-241128-1003", OrderStatus.PACKED,
                "Rohan Gupta", "9811223344", "rohan.gupta@example.com",
                "84 Connaught Place, Block C", "Floor 2",
                "New Delhi", "Delhi", "110001", "Fragile contents, keep upright",
                now.minusHours(6),
                List.of(new SeedItem(bottle, 1)));

        // 4. Order 4 - PACKED (Ananya Roy, Kolkata)
        createSingleOrder("ORD-241128-1004", OrderStatus.PACKED,
                "Ananya Roy", "9830112233", "ananya.roy@example.com",
                "17 Park Street, Apt 3A", "Near St. Xavier's College",
                "Kolkata", "West Bengal", "700016", null,
                now.minusHours(8),
                List.of(new SeedItem(notebook, 2)));

        // 5. Order 5 - SHIPPED (Suresh Patel, Ahmedabad)
        createSingleOrder("ORD-241128-1005", OrderStatus.SHIPPED,
                "Suresh Patel", "9724556677", "suresh.patel@example.com",
                "304 Navrangpura Commercial Hub", "Near Stadium Cross Road",
                "Ahmedabad", "Gujarat", "380009", "Deliver during business hours (10am-6pm)",
                now.minusDays(1),
                List.of(new SeedItem(mug, 1), new SeedItem(bottle, 1)));

        // 6. Order 6 - CANCELLED (Deepika Nair, Kochi)
        createSingleOrder("ORD-241128-1006", OrderStatus.CANCELLED,
                "Deepika Nair", "9447118899", "deepika.nair@example.com",
                "Villa 9, Marine Drive", "Waterfront Promenade",
                "Kochi", "Kerala", "682011", "Customer requested cancellation before packing",
                now.minusDays(1).minusHours(2),
                List.of(new SeedItem(tote, 1)));

        log.info("DataInitializer: seeded 6 fake orders successfully.");
    }

    private void createSingleOrder(String reference, OrderStatus status,
                                  String customerName, String phone, String email,
                                  String address1, String address2,
                                  String city, String state, String pinCode, String notes,
                                  LocalDateTime createdAt,
                                  List<SeedItem> items) {
        BigDecimal total = BigDecimal.ZERO;
        Order order = Order.builder()
                .orderReference(reference)
                .status(status)
                .customerName(customerName)
                .phoneNumber(phone)
                .email(email)
                .addressLine1(address1)
                .addressLine2(address2)
                .city(city)
                .state(state)
                .pinCode(pinCode)
                .orderNotes(notes)
                .totalAmount(BigDecimal.ZERO)
                .createdAt(createdAt)
                .updatedAt(createdAt)
                .build();

        for (SeedItem si : items) {
            BigDecimal subtotal = si.product().getPrice().multiply(BigDecimal.valueOf(si.quantity()));
            total = total.add(subtotal);

            OrderItem item = OrderItem.builder()
                    .order(order)
                    .product(si.product())
                    .productNameSnapshot(si.product().getName())
                    .skuSnapshot(si.product().getSku())
                    .quantity(si.quantity())
                    .unitPrice(si.product().getPrice())
                    .subtotal(subtotal)
                    .build();
            order.addOrderItem(item);
        }

        order.setTotalAmount(total);
        orderRepository.save(order);

        // Deduct stock for non-cancelled orders
        if (status != OrderStatus.CANCELLED) {
            for (SeedItem si : items) {
                Product p = si.product();
                p.setStockQuantity(Math.max(0, p.getStockQuantity() - si.quantity()));
                productRepository.save(p);
            }
        }
    }
}
