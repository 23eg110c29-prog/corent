package com.example.demo.service;

import com.example.demo.config.Way2SmsProperties;
import com.example.demo.exception.BadRequestException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.web.util.UriComponentsBuilder;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;

@Service
public class Way2SmsService {

    private static final Logger log = LoggerFactory.getLogger(Way2SmsService.class);

    private final Way2SmsProperties props;
    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(15))
            .build();

    @Autowired
    public Way2SmsService(Way2SmsProperties props) {
        this.props = props;
    }

    public boolean isSmsDeliveryEnabled() {
        return props.isEnabled();
    }

    public boolean isConfiguredForSending() {
        return props.isEnabled()
                && !isBlank(props.getApiKey())
                && !isBlank(props.getSecretKey())
                && !isBlank(props.getSenderId());
    }

    /**
     * Sends OTP text via Way2SMS HTTP API (GET sendCampaign-style).
     */
    public void sendOtpSms(String rawPhone, String otpCode) {
        String message = "Your CoRent password reset OTP is " + otpCode + ". Valid for 5 minutes. Do not share.";
        if (message.length() > 140) {
            message = message.substring(0, 140);
        }

        String phoneParam = normalizePhone(rawPhone);

        URI uri = UriComponentsBuilder.fromUriString(props.getApiUrl())
                .queryParam("apikey", props.getApiKey())
                .queryParam("secret", props.getSecretKey())
                .queryParam("usetype", props.getUseType())
                .queryParam("phone", phoneParam)
                .queryParam("message", message)
                .queryParam("senderid", props.getSenderId())
                .build()
                .toUri();

        HttpRequest request = HttpRequest.newBuilder()
                .uri(uri)
                .timeout(Duration.ofSeconds(30))
                .GET()
                .build();

        try {
            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
            int status = response.statusCode();
            String body = response.body() != null ? response.body() : "";
            if (status >= 400) {
                log.warn("Way2SMS HTTP {}: {}", status, truncate(body, 500));
                throw new BadRequestException("SMS gateway returned an error. Try again or contact support.");
            }
            String lower = body.toLowerCase();
            if (lower.contains("fail") || lower.contains("error") || lower.contains("invalid")) {
                log.warn("Way2SMS response suggests failure: {}", truncate(body, 500));
                throw new BadRequestException("Could not send SMS. Check Way2SMS settings.");
            }
            log.info("Way2SMS accepted request for phone ending {}", last4(phoneParam));
        } catch (BadRequestException e) {
            throw e;
        } catch (Exception e) {
            log.error("Way2SMS request failed", e);
            throw new BadRequestException("Could not send SMS. Try again later.");
        }
    }

    String normalizePhone(String phone) {
        String digits = phone == null ? "" : phone.replaceAll("\\D", "");
        if (digits.startsWith("91") && digits.length() == 12) {
            return props.isUseIndiaCountryCode() ? digits : digits.substring(2);
        }
        if (digits.length() == 10) {
            return props.isUseIndiaCountryCode() ? "91" + digits : digits;
        }
        return digits;
    }

    private static boolean isBlank(String s) {
        return s == null || s.isBlank();
    }

    private static String truncate(String s, int max) {
        if (s == null) return "";
        return s.length() <= max ? s : s.substring(0, max) + "...";
    }

    private static String last4(String phoneParam) {
        if (phoneParam == null || phoneParam.length() < 4) return "****";
        return phoneParam.substring(phoneParam.length() - 4);
    }
}
