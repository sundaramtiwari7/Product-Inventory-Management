package com.inventory.service;

import com.inventory.model.Product;
import com.inventory.repository.ProductRepository;
import jakarta.persistence.EntityNotFoundException;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ProductService {

    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    public Product addProduct(Product product) {
        validateAndTrim(product, null);
        product.setId(null);
        if (product.getDateAdded() == null) {
            product.setDateAdded(LocalDate.now());
        }
        return productRepository.save(product);
    }

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product getProductById(Long id) {
        return productRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Product not found with ID: " + id));
    }

    public List<Product> searchProductsByName(String name) {
        if (name == null || name.isBlank()) {
            return productRepository.findAll();
        }
        return productRepository.findByNameContainingIgnoreCase(name.trim());
    }

    public List<Product> getProductsByCategory(String category) {
        if (category == null || category.isBlank()) {
            return productRepository.findAll();
        }
        return productRepository.findByCategoryIgnoreCase(category.trim());
    }

    public Product updateProduct(Long id, Product updatedProduct) {
        Product existing = getProductById(id);
        validateAndTrim(updatedProduct, id);

        existing.setName(updatedProduct.getName());
        existing.setCategory(updatedProduct.getCategory());
        existing.setPrice(updatedProduct.getPrice());
        existing.setQuantity(updatedProduct.getQuantity());
        existing.setDescription(updatedProduct.getDescription());
        if (updatedProduct.getDateAdded() != null) {
            existing.setDateAdded(updatedProduct.getDateAdded());
        }

        return productRepository.save(existing);
    }

    public void deleteProduct(Long id) {
        Product existing = getProductById(id);
        productRepository.delete(existing);
    }

    public BigDecimal calculateTotalInventoryValue() {
        List<Product> products = productRepository.findAll();
        BigDecimal totalValue = BigDecimal.ZERO;

        for (Product product : products) {
            if (product.getPrice() != null && product.getQuantity() != null) {
                BigDecimal productTotal = product.getPrice()
                        .multiply(BigDecimal.valueOf(product.getQuantity()));
                totalValue = totalValue.add(productTotal);
            }
        }
        return totalValue;
    }

    private void validateAndTrim(Product product, Long currentProductId) {
        if (product == null) {
            throw new IllegalArgumentException("Product details must not be null.");
        }
        if (product.getName() == null || product.getName().isBlank()) {
            throw new IllegalArgumentException("Product name cannot be empty.");
        }
        if (product.getCategory() == null || product.getCategory().isBlank()) {
            throw new IllegalArgumentException("Product category cannot be empty.");
        }
        if (product.getPrice() == null || product.getPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new IllegalArgumentException("Price must be greater than zero.");
        }
        if (product.getQuantity() == null || product.getQuantity() < 0) {
            throw new IllegalArgumentException("Quantity cannot be negative.");
        }

        String cleanName = product.getName().trim();
        product.setName(cleanName);
        product.setCategory(product.getCategory().trim());
        if (product.getDescription() != null) {
            String cleanDescription = product.getDescription().trim();
            product.setDescription(cleanDescription.isEmpty() ? null : cleanDescription);
        }

        for (Product existing : productRepository.findAll()) {
            boolean sameName = existing.getName() != null
                    && existing.getName().equalsIgnoreCase(cleanName);
            boolean differentRecord = currentProductId == null
                    || !existing.getId().equals(currentProductId);
            if (sameName && differentRecord) {
                throw new IllegalStateException("A product with the name '" + cleanName + "' already exists.");
            }
        }
    }
}
