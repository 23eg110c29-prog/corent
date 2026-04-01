package com.example.demo;

import com.example.demo.config.Way2SmsProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

// 🔥 IMPORTANT: disable default security auto-config
import org.springframework.boot.autoconfigure.security.servlet.SecurityAutoConfiguration;

@SpringBootApplication(exclude = SecurityAutoConfiguration.class)
@EnableConfigurationProperties(Way2SmsProperties.class)
public class CorentApplication {

    public static void main(String[] args) {
        SpringApplication.run(CorentApplication.class, args);
    }
}