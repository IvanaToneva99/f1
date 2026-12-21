package com.f1store.backend.product;

public record VariantResponse(
		Long id,
		String name,
		String paper,
		String ink,
		String accent,
		String layout,
		int stock,
		boolean available) {

	static VariantResponse from(ProductVariant variant) {
		return new VariantResponse(
				variant.getId(),
				variant.getName(),
				variant.getPaper(),
				variant.getInk(),
				variant.getAccent(),
				variant.getLayout(),
				variant.getStock(),
				variant.isAvailable());
	}
}
