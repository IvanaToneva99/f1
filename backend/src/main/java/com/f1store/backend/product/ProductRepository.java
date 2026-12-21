package com.f1store.backend.product;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {

	@Override
	@EntityGraph(attributePaths = "variants")
	List<Product> findAll();

	@Override
	@EntityGraph(attributePaths = "variants")
	Optional<Product> findById(Long id);
}
