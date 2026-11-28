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
}
