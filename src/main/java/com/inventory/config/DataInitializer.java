package com.inventory.config;

import com.inventory.model.Product;
import com.inventory.repository.ProductRepository;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataInitializer implements CommandLineRunner {

    private final ProductRepository productRepository;

    public DataInitializer(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Override
    public void run(String... args) {
        if (productRepository.count() > 0) {
            return;
        }

        LocalDate today = LocalDate.now();

        List<Product> sampleProducts = List.of(
                new Product(
                        null,
                        "Ergonomic Wireless Mouse",
                        "Electronics",
                        new BigDecimal("29.99"),
                        24,
                        "Compact wireless mouse with silent clicks and adjustable DPI.",
                        today),
                new Product(
                        null,
                        "Mechanical Office Keyboard",
                        "Electronics",
                        new BigDecimal("74.50"),
                        12,
                        "Tactile backlit keyboard designed for comfortable daily typing.",
                        today),
                new Product(
                        null,
                        "Adjustable Laptop Stand",
                        "Accessories",
                        new BigDecimal("39.00"),
                        4,
                        "Foldable aluminum stand that raises laptops to eye level.",
                        today),
                new Product(
                        null,
                        "Insulated Steel Water Bottle",
                        "Home & Kitchen",
                        new BigDecimal("22.75"),
                        30,
                        "Double-wall stainless steel bottle keeping drinks cold for 24 hours.",
                        today),
                new Product(
                        null,
                        "A5 Hardcover Dot Notebook",
                        "Stationery",
                        new BigDecimal("14.20"),
                        3,
                        "192-page dotted notebook with thick ink-resistant paper.",
                        today)
        );

        productRepository.saveAll(sampleProducts);
    }
}
