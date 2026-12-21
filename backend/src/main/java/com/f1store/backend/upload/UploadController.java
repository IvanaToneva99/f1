package com.f1store.backend.upload;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.Map;
import java.util.Set;
import java.util.UUID;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/admin/uploads")
public class UploadController {

	private static final Set<String> ALLOWED = Set.of("image/jpeg", "image/png", "image/webp", "image/gif");

	private final Path uploadDir;

	public UploadController(@Value("${f1store.upload-dir}") String uploadDir) throws IOException {
		this.uploadDir = Path.of(uploadDir).toAbsolutePath().normalize();
		Files.createDirectories(this.uploadDir);
	}

	@PostMapping
	public Map<String, String> upload(@RequestParam("file") MultipartFile file) throws IOException {
		if (file.isEmpty()) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Избери снимка.");
		}
		String type = file.getContentType() == null ? "" : file.getContentType();
		if (!ALLOWED.contains(type)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Позволени са само снимки.");
		}
		String extension = switch (type) {
			case "image/png" -> ".png";
			case "image/webp" -> ".webp";
			case "image/gif" -> ".gif";
			default -> ".jpg";
		};
		String filename = UUID.randomUUID() + extension;
		Path target = uploadDir.resolve(filename).normalize();
		if (!target.startsWith(uploadDir)) {
			throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Невалиден файл.");
		}
		file.transferTo(target);
		return Map.of("url", "/uploads/" + filename);
	}
}
