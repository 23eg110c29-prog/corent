package com.example.demo;

import com.example.demo.config.Way2SmsProperties;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.EnableConfigurationProperties;

@SpringBootApplication
@EnableConfigurationProperties(Way2SmsProperties.class)
public class CorentApplication {

    public static void main(String[] args) {
        SpringApplication.run(CorentApplication.class, args);
    }
}