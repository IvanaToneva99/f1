package com.f1store.backend.product;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

public record VariantRequest(
		@NotBlank String name,
		String paper,
		String ink,
		String accent,
		String layout,
		@Min(0) int stock,
		boolean available) {
}
