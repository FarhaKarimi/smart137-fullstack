package com.example.smart137.config;

import com.example.smart137.model.Role;
import com.example.smart137.model.User;
import com.example.smart137.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Seeds a default admin user if the DB is empty.
 * phoneNumber: admin
 * password: admin123
 */
@Configuration
public class DataInitializer {

    @Bean
    public CommandLineRunner seedUsers(UserRepository userRepository) {
        return args -> {
            if (userRepository.count() == 0) {
                User admin = new User("admin", "System Admin", Role.ADMIN, "admin123");
                userRepository.save(admin);
            }
        };
    }
}
