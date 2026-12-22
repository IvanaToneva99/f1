package com.f1store.backend.product;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ProductService {

	private static final Set<String> CATEGORIES = Set.of("posters", "cards", "toys", "models", "apparel");

	private final ProductRepository products;

	public ProductService(ProductRepository products) {
		this.products = products;
	}

	@Transactional(readOnly = true)
	public List<ProductResponse> list() {
		return products.findAll().stream().map(ProductResponse::from).toList();
	}

	@Transactional
	public ProductResponse create(ProductRequest request) {
		Product product = new Product();
		apply(product, request);
		return ProductResponse.from(products.save(product));
	}

	@Transactional
	public ProductResponse update(Long id, ProductRequest request) {
		Product product = products.findById(id)
				.orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Продуктът не е намерен."));
		apply(product, request);
		return ProductResponse.from(product);
	}

	@Transactional
	public void delete(Long id) {
		if (!products.existsById(id)) {
			throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Продуктът не е намерен.");
		}
		products.deleteById(id);
	}

	@Transactional
	public void deleteMany(List<Long> ids) {
		if (ids == null || ids.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Избери поне един продукт.");
		}
		for (Long id : ids) {
			delete(id);
		}
	}

	private void apply(Product product, ProductRequest request) {
		if (!CATEGORIES.contains(request.category())) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Невалидна категория.");
		}
		product.setTitle(request.title().trim());
		product.setDescription(request.description().trim());
		product.setPrice(request.price());
		product.setCategory(request.category());
		product.setImageUrl(blankToNull(request.imageUrl()));
		product.setImageAlt(blankToNull(request.imageAlt()));
		product.setStock(request.stock());
		product.setAvailable(request.available());
		product.setArtTitle(blankToNull(request.artTitle()));
		product.setCircuit(blankToNull(request.circuit()));
		product.setCode(blankToNull(request.code()));
		product.setYear(blankToNull(request.year()));
		product.setTrack(blankToNull(request.track()));

		List<ProductVariant> variants = new ArrayList<>();
		if (request.variants() != null) {
			for (VariantRequest item : request.variants()) {
				ProductVariant variant = new ProductVariant();
				variant.setName(item.name().trim());
				variant.setPaper(blankToNull(item.paper()));
				variant.setInk(blankToNull(item.ink()));
				variant.setAccent(blankToNull(item.accent()));
				variant.setLayout(blankToNull(item.layout()));
				variant.setStock(item.stock());
				variant.setAvailable(item.available());
				variants.add(variant);
			}
		}
		product.replaceVariants(variants);
		if (!variants.isEmpty()) {
			int total = variants.stream().mapToInt(ProductVariant::getStock).sum();
			product.setStock(total);
		}
	}

	private String blankToNull(String value) {
		if (value == null) {
			return null;
		}
		String trimmed = value.trim();
		return trimmed.isEmpty() ? null : trimmed;
	}
}
