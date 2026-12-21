package com.f1store.backend.product;

import java.util.List;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record ProductRequest(
		@NotBlank String title,
		@NotBlank String description,
		@Min(0) int price,
		@NotBlank String category,
		String imageUrl,
		String imageAlt,
		@Min(0) int stock,
		boolean available,
		String artTitle,
		String circuit,
		String code,
		String year,
		String track,
		@Valid List<VariantRequest> variants) {
}
