package com.api_gateway.api_gateway.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpServletResponseWrapper;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.Collection;

@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
public class CorsResponseFilter extends OncePerRequestFilter {

    private static final String ACAO_HEADER = "Access-Control-Allow-Origin";
    private static final String ACAC_HEADER = "Access-Control-Allow-Credentials";
    private static final String ALLOWED_ORIGIN = "http://localhost:5173";

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        filterChain.doFilter(request, new CorsFixResponseWrapper(response));
    }

    private static class CorsFixResponseWrapper extends HttpServletResponseWrapper {

        public CorsFixResponseWrapper(HttpServletResponse response) {
            super(response);
        }

        @Override
        public void addHeader(String name, String value) {
            if (ACAO_HEADER.equalsIgnoreCase(name)) {
                // Remove existing and set only once
                ((HttpServletResponse) getResponse()).setHeader(ACAO_HEADER, ALLOWED_ORIGIN);
                return;
            }
            if (ACAC_HEADER.equalsIgnoreCase(name)) {
                ((HttpServletResponse) getResponse()).setHeader(ACAC_HEADER, "true");
                return;
            }
            super.addHeader(name, value);
        }

        @Override
        public void setHeader(String name, String value) {
            if (ACAO_HEADER.equalsIgnoreCase(name)) {
                super.setHeader(ACAO_HEADER, ALLOWED_ORIGIN);
                return;
            }
            super.setHeader(name, value);
        }
    }
}
