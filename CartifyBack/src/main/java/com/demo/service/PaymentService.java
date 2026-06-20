package com.demo.service;

import com.demo.config.RazorpayConfig;
import com.demo.entity.*;
import com.demo.repo.*;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import org.json.JSONObject;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Map;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

@Service
public class PaymentService {

    private final RazorpayConfig razorpayConfig;
    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartRepository cartRepository;

    public PaymentService(
            RazorpayConfig razorpayConfig,
            OrderRepository orderRepository,
            OrderItemRepository orderItemRepository,
            CartRepository cartRepository
    ) {
        this.razorpayConfig = razorpayConfig;
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.cartRepository = cartRepository;
    }

    // ================= CREATE ORDER =================
    @Transactional
    public String createOrder(int userId, BigDecimal totalAmount) throws RazorpayException {

        String keyId = razorpayConfig.getId();
        String keySecret = razorpayConfig.getSecret();

        if (keyId == null || keySecret == null) {
            throw new RuntimeException("Razorpay keys NOT loaded from environment");
        }

        System.out.println("KEY_ID = [" + keyId + "]");
        System.out.println("KEY_SECRET = [" + keySecret + "]");

        RazorpayClient client = new RazorpayClient(keyId, keySecret);

        long amountInPaise = totalAmount
                .multiply(BigDecimal.valueOf(100))
                .setScale(0, RoundingMode.HALF_UP)
                .longValue();

        JSONObject request = new JSONObject();
        request.put("amount", amountInPaise);
        request.put("currency", "INR");
        request.put("receipt", "rcpt_" + System.currentTimeMillis());

        com.razorpay.Order razorpayOrder = client.orders.create(request);

        Order order = new Order();
        order.setOrderId(razorpayOrder.get("id"));
        order.setUserId(userId);
        order.setTotalAmount(totalAmount);
        order.setStatus(OrderStatus.PENDING);

        orderRepository.save(order);

        return order.getOrderId();
    }

    // ================= VERIFY PAYMENT =================
    @Transactional
    public boolean verifyPayment(String orderId,
                                  String paymentId,
                                  String signature,
                                  int userId) {

        try {

            String payload = orderId + "|" + paymentId;

            String expectedSignature = hmacSha256(payload, razorpayConfig.getSecret());

            System.out.println("PAYLOAD = " + payload);
            System.out.println("EXPECTED = " + expectedSignature);
            System.out.println("RECEIVED = " + signature);

            if (signature == null ||
                !expectedSignature.equalsIgnoreCase(signature.trim())) {
                System.out.println("❌ SIGNATURE MISMATCH");
                return false;
            }

            Order order = orderRepository.findByOrderId(orderId)
                    .orElseThrow(() -> new RuntimeException("Order not found"));

            order.setStatus(OrderStatus.SUCCESS);
            orderRepository.save(order);

            List<CartItem> cartItems =
                    cartRepository.findCartItemsWithProductDetails(userId);

            for (CartItem c : cartItems) {

                OrderItem item = new OrderItem();
                item.setOrder(order);
                item.setProductId(c.getProduct().getProductId());
                item.setQuantity(c.getQuantity());
                item.setPricePerUnit(c.getProduct().getPrice());

                item.setTotalPrice(
                        c.getProduct().getPrice()
                                .multiply(BigDecimal.valueOf(c.getQuantity()))
                );

                orderItemRepository.save(item);
            }

            cartRepository.deleteAllCartItemsByUserId(userId);

            return true;

        } catch (Exception e) {
            throw new RuntimeException("Payment failed: " + e.getMessage());
        }
    }

    // ================= HMAC SHA256 =================
    private String hmacSha256(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");

            SecretKeySpec secretKey = new SecretKeySpec(
                    secret.getBytes(StandardCharsets.UTF_8),
                    "HmacSHA256"
            );

            mac.init(secretKey);

            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));

            StringBuilder hexString = new StringBuilder();

            for (byte b : hash) {
                String hex = Integer.toHexString(0xff & b);
                if (hex.length() == 1) hexString.append('0');
                hexString.append(hex);
            }

            return hexString.toString();

        } catch (Exception e) {
            throw new RuntimeException("HMAC error", e);
        }
    }
    
    
    @Transactional
    public Map<String, Object> createOrderResponse(
            int userId,
            BigDecimal totalAmount) throws RazorpayException {

        String keyId = razorpayConfig.getId();
        String keySecret = razorpayConfig.getSecret();

        RazorpayClient client =
                new RazorpayClient(keyId, keySecret);

        long amountInPaise = totalAmount
                .multiply(BigDecimal.valueOf(100))
                .longValue();

        JSONObject request = new JSONObject();
        request.put("amount", amountInPaise);
        request.put("currency", "INR");
        request.put("receipt", "rcpt_" + System.currentTimeMillis());

        com.razorpay.Order razorpayOrder =
                client.orders.create(request);

        Order order = new Order();
        order.setOrderId(razorpayOrder.get("id"));
        order.setUserId(userId);
        order.setTotalAmount(totalAmount);
        order.setStatus(OrderStatus.PENDING);

        orderRepository.save(order);

        return Map.of(
                "id", razorpayOrder.get("id"),
                "amount", razorpayOrder.get("amount"),
                "currency", razorpayOrder.get("currency"),
                "key", keyId
        );
    }
}