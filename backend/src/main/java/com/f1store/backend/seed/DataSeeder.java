package com.f1store.backend.seed;

import java.util.List;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import com.f1store.backend.product.Product;
import com.f1store.backend.product.ProductRepository;
import com.f1store.backend.product.ProductVariant;

@Component
public class DataSeeder implements CommandLineRunner {

	private final ProductRepository products;

	public DataSeeder(ProductRepository products) {
		this.products = products;
	}

	@Override
	public void run(String... args) {
		if (products.count() > 0) {
			return;
		}

		products.save(poster(
				"Monaco After Dark",
				"Нощен принт с пристанищна светлина и една състезателна линия.",
				42,
				"Monaco",
				"Circuit de Monaco",
				"MC",
				"26",
				"M8 42 C 28 42, 36 14, 68 18 S 112 50, 152 20",
				List.of(
						variant("Harbour", "#0e1c33", "#f3e6c4", "#d6b25e", "stack", 4),
						variant("Signal", "#b42318", "#fff7f2", "#1a1a1a", "split", 3),
						variant("Chalk", "#f4efe6", "#1c1915", "#1c4f73", "frame", 2),
						variant("Ink", "#121212", "#f2f2f2", "#e23b2f", "ribbon", 0))));

		products.save(poster(
				"Monza Straight",
				"Храмът на скоростта, събран в една дълга хоризонтална линия.",
				38,
				"Monza",
				"Autodromo Nazionale",
				"MZ",
				"26",
				"M6 34 H78 L98 16 H154",
				List.of(
						variant("Rosso", "#8f1d1d", "#f8efe8", "#f0d7a2", "split", 5),
						variant("Asphalt", "#2a2e33", "#e7e2d8", "#d0d5dc", "stack", 4),
						variant("Ivory", "#f3efe4", "#1e1a16", "#8f1d1d", "frame", 3),
						variant("Night", "#14181f", "#e8eef8", "#7ea0c4", "ribbon", 2))));

		products.save(poster(
				"Silverstone Grid",
				"Геометрия на стартовата решетка върху британско състезателно поле.",
				36,
				"Silverstone",
				"Silverstone Circuit",
				"SIL",
				"26",
				"M8 48 C 26 48, 30 12, 58 16 C 88 20, 80 50, 112 40 C 134 34, 140 14, 154 18",
				List.of(
						variant("Green", "#1d3a2a", "#e7f0e4", "#e4c56a", "frame", 6),
						variant("Silver", "#d5d8dc", "#1c2128", "#8a1f1b", "stack", 3),
						variant("Cream", "#efe6d4", "#243024", "#1d3a2a", "split", 2),
						variant("Black", "#101010", "#f5f1e8", "#d7c39a", "ribbon", 1))));

		products.save(poster(
				"Spa Eau Rouge",
				"Изкачването през дърветата, нарисувано като една крива.",
				44,
				"Spa",
				"Circuit de Spa-Francorchamps",
				"SPA",
				"26",
				"M8 50 C 40 50, 46 10, 78 16 C 110 22, 114 48, 152 18",
				List.of(
						variant("Forest", "#1a2b22", "#e6f0df", "#c45c26", "stack", 4),
						variant("Rain", "#4e5c66", "#f4f7f8", "#e7d27a", "ribbon", 2),
						variant("Amber", "#c46a1a", "#1c1208", "#1a2b22", "split", 3),
						variant("Pit", "#1b1a17", "#f3ecdf", "#6f8f72", "frame", 2))));

		products.save(poster(
				"Suzuka Figure",
				"Осмицата, сведена до лента и номер.",
				40,
				"Suzuka",
				"Suzuka International",
				"SUZ",
				"26",
				"M18 48 C 18 14, 72 8, 82 32 C 92 56, 142 52, 142 20",
				List.of(
						variant("Indigo", "#1c2454", "#f2efe6", "#e25b3a", "ribbon", 3),
						variant("Sunset", "#e26a3a", "#1d140f", "#1c2454", "split", 2),
						variant("White", "#f7f4ef", "#1a1a1a", "#1c2454", "frame", 4),
						variant("Crimson", "#7a1830", "#f8e9ea", "#f0c9a0", "stack", 1))));

		products.save(poster(
				"Interlagos Dusk",
				"Къса обиколка и дълъг залез върху плътна хартия.",
				39,
				"Interlagos",
				"Autódromo José Carlos Pace",
				"INT",
				"26",
				"M12 18 C 40 6, 48 42, 80 36 C 114 30, 118 10, 150 28",
				List.of(
						variant("Dusk", "#3a2744", "#f6e7d4", "#e07a3d", "split", 3),
						variant("Verde", "#1f4d32", "#f3f6e8", "#e2c15a", "stack", 2),
						variant("Sand", "#e6d3b1", "#2a2118", "#1f4d32", "frame", 2),
						variant("Midnight", "#0f141c", "#e7eef8", "#d7a441", "ribbon", 0))));

		products.save(photo("cards", "Grid Start Card", "Една премиум карта със златен ръб.", 12,
				"products/card-grid.jpg", "Колекционерска карта с червен болид", 8));
		products.save(photo("cards", "Weekend Pack", "Запечатан пакет за целия състезателен уикенд.", 18,
				"products/card-pack.jpg", "Купчина карти в черен калъф", 5));
		products.save(photo("toys", "Rosso Die-Cast", "Малка лъскава количка за бюрото.", 32,
				"products/toy-rosso.jpg", "Червена метална играчка болид", 3));
		products.save(photo("toys", "Navy Pit Helmet", "Играчка каска със златна лента.", 22,
				"products/toy-helmet.jpg", "Тъмносиня каска със златна лента", 0));
		products.save(photo("models", "Garage Green Model", "Макет на болид върху дървена основа.", 64,
				"products/model-green.jpg", "Зелен макет на болид", 2));
		products.save(photo("apparel", "Brim Cap", "Черна шапка с червена лента на козирката.", 24,
				"products/cap-black.jpg", "Черна шапка с червена козирка", 7));
		products.save(photo("apparel", "Stripe Tee", "Черна тениска с една златна лента на гърдите.", 29,
				"products/tee-black.jpg", "Сгъната черна тениска със златна лента", 4));
	}

	private Product poster(String title, String description, int price, String artTitle, String circuit, String code,
			String year, String track, List<ProductVariant> variants) {
		Product product = new Product();
		product.setTitle(title);
		product.setDescription(description);
		product.setPrice(price);
		product.setCategory("posters");
		product.setAvailable(true);
		product.setArtTitle(artTitle);
		product.setCircuit(circuit);
		product.setCode(code);
		product.setYear(year);
		product.setTrack(track);
		product.replaceVariants(variants);
		product.setStock(variants.stream().mapToInt(ProductVariant::getStock).sum());
		return product;
	}

	private Product photo(String category, String title, String description, int price, String image, String alt,
			int stock) {
		Product product = new Product();
		product.setTitle(title);
		product.setDescription(description);
		product.setPrice(price);
		product.setCategory(category);
		product.setImageUrl(image);
		product.setImageAlt(alt);
		product.setStock(stock);
		product.setAvailable(stock > 0);
		return product;
	}

	private ProductVariant variant(String name, String paper, String ink, String accent, String layout, int stock) {
		ProductVariant variant = new ProductVariant();
		variant.setName(name);
		variant.setPaper(paper);
		variant.setInk(ink);
		variant.setAccent(accent);
		variant.setLayout(layout);
		variant.setStock(stock);
		variant.setAvailable(stock > 0);
		return variant;
	}
}
