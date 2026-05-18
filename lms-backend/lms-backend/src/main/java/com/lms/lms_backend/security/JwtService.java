package com.lms.lms_backend.security;

import com.lms.lms_backend.config.JwtProperties;
import com.lms.lms_backend.entity.User;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.io.DecodingException;
import io.jsonwebtoken.io.Decoders;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;

@Service
public class JwtService {

    private final JwtProperties jwtProperties;

    public JwtService(JwtProperties jwtProperties) {
        this.jwtProperties = jwtProperties;
    }

    public String generateToken(User user) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + jwtProperties.getExpirationMs());

        return Jwts.builder()
                .subject(user.getEmail())
                .claim("userId", user.getId())
                .claim("email", user.getEmail())
                .claim("roleName", user.getRole() != null ? user.getRole().getName() : null)
                .issuedAt(now)
                .expiration(expiryDate)
                .signWith(getSigningKey())
                .compact();
    }

    public Claims extractAllClaims(String token) {
        return Jwts.parser()
                .verifyWith(getSigningKey())
                .build()
                .parseSignedClaims(token)
                .getPayload();
    }

    public Long extractUserId(String token) {
        Object userId = extractAllClaims(token).get("userId");

        if (userId instanceof Number number) {
            return number.longValue();
        }

        return userId != null ? Long.parseLong(userId.toString()) : null;
    }

    public String extractEmail(String token) {
        Object email = extractAllClaims(token).get("email");
        return email != null ? email.toString() : null;
    }

    public boolean isTokenValid(String token, User user) {
        Claims claims = extractAllClaims(token);
        String email = claims.get("email", String.class);
        return email != null
                && email.equalsIgnoreCase(user.getEmail())
                && claims.getExpiration() != null
                && claims.getExpiration().after(new Date());
    }

    private SecretKey getSigningKey() {
        String secret = jwtProperties.getSecret();

        if (secret == null || secret.isBlank()) {
            throw new IllegalStateException("JWT secret is not configured");
        }

        byte[] keyBytes = isBase64(secret)
                ? Decoders.BASE64.decode(secret)
                : secret.getBytes(StandardCharsets.UTF_8);

        return Keys.hmacShaKeyFor(keyBytes);
    }

    private boolean isBase64(String value) {
        try {
            Decoders.BASE64.decode(value);
            return true;
        } catch (IllegalArgumentException | DecodingException exception) {
            return false;
        }
    }
}
