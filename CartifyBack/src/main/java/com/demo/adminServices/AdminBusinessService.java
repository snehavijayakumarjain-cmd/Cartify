package com.demo.adminServices;

import com.demo.entity.*;
import com.demo.repo.*;

import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;

@Service
public class AdminBusinessService {

    private final OrderRepository orderRepository;
    private final ProductRepository productRepository;

    public AdminBusinessService(OrderRepository orderRepository,
                                ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.productRepository = productRepository;
    }

    // ================= MONTHLY =================
    public Map<String, Object> calculateMonthlyBusiness(int month, int year) {

        List<Order> orders =
                orderRepository.findSuccessfulOrdersByMonthAndYear(
                        month, year, OrderStatus.SUCCESS
                );

        return buildReport(orders);
    }

    // ================= DAILY =================
    public Map<String, Object> calculateDailyBusiness(LocalDate date) {

        List<Order> orders =
                orderRepository.findSuccessfulOrdersByDate(
                        date.atStartOfDay(),
                        OrderStatus.SUCCESS
                );

        return buildReport(orders);
    }

    // ================= YEARLY =================
    public Map<String, Object> calculateYearlyBusiness(int year) {

        List<Order> orders =
                orderRepository.findSuccessfulOrdersByYear(
                        year, OrderStatus.SUCCESS
                );

        return buildReport(orders);
    }

    // ================= OVERALL =================
    public Map<String, Object> calculateOverallBusiness() {

        List<Order> orders =
                orderRepository.findAllByStatus(OrderStatus.SUCCESS);

        BigDecimal total = orderRepository.calculateOverallBusiness();

        Map<String, Object> result = buildReport(orders);
        result.put("totalBusiness", total.doubleValue());

        return result;
    }

    // ================= COMMON REPORT =================
    private Map<String, Object> buildReport(List<Order> orders) {

        double totalBusiness = 0.0;
        Map<String, Integer> categorySales = new HashMap<>();

        for (Order order : orders) {

            totalBusiness += order.getTotalAmount().doubleValue();

            // ✅ FIXED: Use JPA relation (NO extra DB query)
            List<OrderItem> orderItems = order.getOrderItems();

            for (OrderItem item : orderItems) {

                String category =
                        productRepository.findCategoryNameByProductId(item.getProductId());

                if (category == null) {
                    category = "UNKNOWN";
                }

                categorySales.put(
                        category,
                        categorySales.getOrDefault(category, 0) + item.getQuantity()
                );
            }
        }

        Map<String, Object> response = new HashMap<>();
        response.put("totalBusiness", totalBusiness);
        response.put("categorySales", categorySales);

        return response;
    }
}