package com.demo.service;

import com.demo.entity.Category;
import com.demo.entity.Product;
import com.demo.entity.ProductImage;
import com.demo.repo.ProductRepository;
import com.demo.repo.ProductImageRepository;
import com.demo.repo.CategoryRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@Service
public class ProductService {

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CategoryRepository categoryRepository;

    public List<Product> getProductsByCategory(String categoryName) {

        if (categoryName == null || categoryName.isBlank()) {
            return productRepository.findAll();
        }

        return categoryRepository.findByCategoryName(categoryName)
                .map(category ->
                        productRepository.findByCategory_CategoryId(category.getCategoryId())
                )
                .orElseThrow(() -> new RuntimeException("Category not found"));
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }
}