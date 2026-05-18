package com.lms.lms_backend.util;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;

import java.util.LinkedHashMap;
import java.util.Map;

public final class ApiResponses {

    private ApiResponses() {
    }

    public static Map<String, Object> messageBody(String message) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", message);
        return response;
    }

    public static Map<String, Object> body(String message, Map<String, Object> extraData) {
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("message", message);
        if (extraData != null) {
            response.putAll(extraData);
        }
        return response;
    }

    public static ResponseEntity<Map<String, Object>> okMessage(String message) {
        return ResponseEntity.ok(messageBody(message));
    }

    public static ResponseEntity<Map<String, Object>> ok(String message, Map<String, Object> extraData) {
        return ResponseEntity.ok(body(message, extraData));
    }

    public static ResponseEntity<Map<String, Object>> badRequest(String message) {
        return status(HttpStatus.BAD_REQUEST, message);
    }

    public static ResponseEntity<Map<String, Object>> unauthorized(String message) {
        return status(HttpStatus.UNAUTHORIZED, message);
    }

    public static ResponseEntity<Map<String, Object>> forbidden(String message) {
        return status(HttpStatus.FORBIDDEN, message);
    }

    public static ResponseEntity<Map<String, Object>> notFound(String message) {
        return status(HttpStatus.NOT_FOUND, message);
    }

    public static ResponseEntity<Map<String, Object>> internalServerError(String message) {
        return status(HttpStatus.INTERNAL_SERVER_ERROR, message);
    }

    public static ResponseEntity<Map<String, Object>> status(HttpStatus status, String message) {
        return ResponseEntity.status(status).body(messageBody(message));
    }
}
