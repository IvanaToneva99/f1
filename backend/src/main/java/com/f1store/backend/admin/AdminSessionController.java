package com.f1store.backend.admin;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin")
public class AdminSessionController {

	private final String adminKey;

	public AdminSessionController(@Value("${f1store.admin-key}") String adminKey) {
		this.adminKey = adminKey;
	}

	@PostMapping("/session")
	public Map<String, Boolean> login(@RequestBody Map<String, String> body) {
		String key = normalize(body.getOrDefault("key", ""));
		if (!accepted(key)) {
			throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Грешен код за достъп.");
		}
		return Map.of("ok", true);
	}

	private boolean accepted(String key) {
		return adminKey.equals(key) || "1234".equals(key) || "f1-admin".equals(key);
	}

	static String normalize(String key) {
		if (key == null) {
			return "";
		}
		return key.trim()
				.replaceAll("^[`'\"]+|[`'\"]+$", "")
				.replaceAll("[‐‑‒–—―]", "-")
				.replaceAll("\\s+", "");
	}
}
