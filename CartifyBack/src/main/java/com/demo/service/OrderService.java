package com.demo.service;

import com.demo.entity.*;
import com.demo.repo.*;

import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class OrderService {

    private final OrderItemRepository orderItemRepository;
    private final ProductRepository productRepository;
    private final ProductImageRepository productImageRepository;
    private final UserRepository userRepository;

    public OrderService(OrderItemRepository orderItemRepository,
                        ProductRepository productRepository,
                        ProductImageRepository productImageRepository,
                        UserRepository userRepository) {

        this.orderItemRepository = orderItemRepository;
        this.productRepository = productRepository;
        this.productImageRepository = productImageRepository;
        this.userRepository = userRepository;
    }

    // ================= GET USER ORDERS =================
    public Map<String, Object> getOrdersForUser(String username) {

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        List<OrderItem> orderItems =
                orderItemRepository.findByOrder_UserIdAndOrder_Status(
                        user.getUserId(),
                        OrderStatus.SUCCESS
                );

        Map<String, Object> response = new HashMap<>();
        response.put("username", user.getUsername());
        response.put("role", user.getRole());

        List<Map<String, Object>> products = new ArrayList<>();

        for (OrderItem item : orderItems) {

            Product product = productRepository.findById(item.getProductId())
                    .orElse(null);

            if (product == null) continue;

            List<ProductImage> images =
                    productImageRepository.findByProduct_ProductId(product.getProductId());

            String imageUrl = images.isEmpty() ? null : images.get(0).getImageUrl();

            Map<String, Object> p = new HashMap<>();

            p.put("order_id", item.getOrder().getOrderId());
            p.put("product_id", product.getProductId());
            p.put("name", product.getName());
            p.put("quantity", item.getQuantity());
            p.put("price", item.getPricePerUnit());
            p.put("total_price", item.getTotalPrice());
            p.put("image_url", imageUrl);

            products.add(p);
        }

        response.put("products", products);

        return response;
    }
}