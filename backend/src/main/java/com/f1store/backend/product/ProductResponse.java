package com.f1store.backend.product;

import java.util.List;

public record ProductResponse(
		Long id,
		String title,
		String description,
		int price,
		String category,
		String imageUrl,
		String imageAlt,
		int stock,
		boolean available,
		String artTitle,
		String circuit,
		String code,
		String year,
		String track,
		List<VariantResponse> variants) {

	static ProductResponse from(Product product) {
		return new ProductResponse(
				product.getId(),
				product.getTitle(),
				product.getDescription(),
				product.getPrice(),
				product.getCategory(),
				product.getImageUrl(),
				product.getImageAlt(),
				product.getStock(),
				product.isAvailable(),
				product.getArtTitle(),
				product.getCircuit(),
				product.getCode(),
				product.getYear(),
				product.getTrack(),
				product.getVariants().stream().map(VariantResponse::from).toList());
	}
}
