package com.demo.controller;

import com.demo.entity.Product;
import com.demo.entity.ProductImage;
import com.demo.repo.ProductImageRepository;
import com.demo.service.ProductService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
@RequestMapping("/api/products")
public class ProductController {

    @Autowired
    private ProductService productService;

    @Autowired
    private ProductImageRepository productImageRepository;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getProducts(
            @RequestParam(required = false) String category) {

        List<Product> products;

        if (category == null || category.isEmpty()) {
            products = productService.getAllProducts();
        } else {
            products = productService.getProductsByCategory(category);
        }

        List<Map<String, Object>> productList = new ArrayList<>();

        for (Product product : products) {

            Map<String, Object> p = new HashMap<>();

            p.put("productId", product.getProductId());
            p.put("name", product.getName());
            p.put("description", product.getDescription());
            p.put("price", product.getPrice());
            p.put("stock", product.getStock());

            List<String> images = productImageRepository
                    .findByProduct_ProductId(product.getProductId())
                    .stream()
                    .map(ProductImage::getImageUrl)
                    .collect(Collectors.toList());

            p.put("images", images);

            productList.add(p);
        }

        return ResponseEntity.ok(Map.of("products", productList));
    }

}