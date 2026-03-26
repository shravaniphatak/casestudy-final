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
// explanation of the concepts used here and then Explanation of this entire:
// explanation of the concepts used here:
// CORS (Cross-Origin Resource Sharing): CORS is a security feature implemented
// by web browsers that prevents web pages from making requests to a different
// origin (domain, protocol, or port) than the one that served the web page. It
// helps protect users from malicious websites trying to access their data on
// other sites without permission.

// code according to the whole project:
// definition of CORS (Cross-Origin Resource Sharing): CORS is a security
// feature implemented by web browsers
// that prevents web pages from making requests to a different origin (domain,
// protocol, or port) than the one
// that served the web page. It helps protect users from malicious websites
// trying to access their data on
// other sites without permission.

// Access-Control-Allow-Origin (ACAO): This is a response header that indicates
// which origins are allowed to
// access the resource. When a browser makes a cross-origin request, it checks
// this header to determine whether
// the request should be allowed or not. In our code, we're setting this header
// to allow requests from
// "http://localhost:5173".

// Access-Control-Allow-Credentials (ACAC): This header indicates whether the
// browser should include credentials
// (such as cookies or authentication headers) in the cross-origin request.
// Setting it to "true" allows
// credentials to be sent with the request.

// OncePerRequestFilter: This is a Spring Framework class that ensures the
// filter is applied only once per
// request. It's useful for filters that need to perform some action on each
// HTTP request, like adding headers
// or modifying the request/response objects.

// HttpServletResponseWrapper: This is a class provided by the Java Servlet API
// that allows you to wrap an
// HttpServletResponse object. It provides a way to modify or enhance the
// behavior of the original response
// object without directly modifying it. In our code, we use it to override the
// addHeader and setHeader methods
// to ensure that the CORS headers are properly set.

// The purpose of this code is to enable Cross-Origin Resource Sharing (CORS)
// for the API Gateway.
// It ensures that requests coming from the specified origin
// ("http://localhost:5173") are allowed to access
// resources on the server, and that credentials (like cookies or authentication
// headers) can be included
// in those requests. This is essential for allowing a frontend application
// running on a different origin
// (in this case, a React app on localhost:5173) to communicate with the backend
// API Gateway.to restrict web pages from making requests to a different