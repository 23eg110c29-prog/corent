package com.example.demo.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

/**
 * Way2SMS HTTP API (e.g. sendCampaign). Get apikey / secret from your Way2SMS dashboard.
 * Docs vary by plan — adjust {@link #apiUrl} and param names if your account uses different fields.
 */
@ConfigurationProperties(prefix = "app.sms.way2sms")
public class Way2SmsProperties {

    /** Set true and fill credentials to send real SMS; otherwise OTP is logged only. */
    private boolean enabled = false;

    /** Typical: https://smsapi.way2sms.com/api/v1/sendCampaign */
    private String apiUrl = "https://smsapi.way2sms.com/api/v1/sendCampaign";

    private String apiKey = "";
    private String secretKey = "";
    private String useType = "prod";
    private String senderId = "";

    /** Prefix mobiles with 91 for India if true (default). */
    private boolean useIndiaCountryCode = true;

    public boolean isEnabled() {
        return enabled;
    }

    public void setEnabled(boolean enabled) {
        this.enabled = enabled;
    }

    public String getApiUrl() {
        return apiUrl;
    }

    public void setApiUrl(String apiUrl) {
        this.apiUrl = apiUrl;
    }

    public String getApiKey() {
        return apiKey;
    }

    public void setApiKey(String apiKey) {
        this.apiKey = apiKey;
    }

    public String getSecretKey() {
        return secretKey;
    }

    public void setSecretKey(String secretKey) {
        this.secretKey = secretKey;
    }

    public String getUseType() {
        return useType;
    }

    public void setUseType(String useType) {
        this.useType = useType;
    }

    public String getSenderId() {
        return senderId;
    }

    public void setSenderId(String senderId) {
        this.senderId = senderId;
    }

    public boolean isUseIndiaCountryCode() {
        return useIndiaCountryCode;
    }

    public void setUseIndiaCountryCode(boolean useIndiaCountryCode) {
        this.useIndiaCountryCode = useIndiaCountryCode;
    }
}
