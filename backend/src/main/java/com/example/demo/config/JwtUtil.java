package com.example.demo.config;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public class JwtUtil {

    private static final String SECRET_KEY = "super-secret-dealership-key-for-jwt-signature-verification-pass-phrase-etc";

    public static String generateToken(String email, String role) {
        try {
            // Header: JWT standard configuration
            String header = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";

            // Payload: Contains the user identity and issuing timestamps
            long now = System.currentTimeMillis() / 1000;
            long exp = now + 3600; // 1-hour validity window
            String payload = String.format("{\"sub\":\"%s\",\"role\":\"%s\",\"iat\":%d,\"exp\":%d}", email, role, now, exp);

            // Base64Url Encode components
            String encodedHeader = Base64.getUrlEncoder().withoutPadding().encodeToString(header.getBytes(StandardCharsets.UTF_8));
            String encodedPayload = Base64.getUrlEncoder().withoutPadding().encodeToString(payload.getBytes(StandardCharsets.UTF_8));

            String signatureInput = encodedHeader + "." + encodedPayload;

            // Generate HmacSHA256 signature hash
            Mac sha256Hmac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(SECRET_KEY.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            sha256Hmac.init(secretKeySpec);

            byte[] signatureBytes = sha256Hmac.doFinal(signatureInput.getBytes(StandardCharsets.UTF_8));
            String encodedSignature = Base64.getUrlEncoder().withoutPadding().encodeToString(signatureBytes);

            // Assemble into Header.Payload.Signature token layout string
            return signatureInput + "." + encodedSignature;
        } catch (Exception e) {
            throw new RuntimeException("Error executing token generation signature", e);
        }
    }

    public static String generateToken(String email) {
        return generateToken(email, "USER");
    }
}
