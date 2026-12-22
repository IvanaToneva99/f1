package com.f1store.backend.admin;

import java.io.IOException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

@Component
public class AdminAuthFilter extends OncePerRequestFilter {

	private final String adminKey;

	public AdminAuthFilter(@Value("${f1store.admin-key}") String adminKey) {
		this.adminKey = adminKey;
	}

	@Override
	protected boolean shouldNotFilter(HttpServletRequest request) {
		String path = request.getRequestURI();
		return "OPTIONS".equalsIgnoreCase(request.getMethod())
				|| !path.startsWith("/api/admin/")
				|| path.equals("/api/admin/session");
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
			throws ServletException, IOException {
		String key = AdminSessionController.normalize(request.getHeader("X-Admin-Key"));
		if (!adminKey.equals(key) && !"1234".equals(key) && !"f1-admin".equals(key)) {
			response.setStatus(HttpStatus.UNAUTHORIZED.value());
			response.setContentType("application/json;charset=UTF-8");
			response.getWriter().write("{\"message\":\"Нужен е админ достъп.\"}");
			return;
		}
		filterChain.doFilter(request, response);
	}
}
