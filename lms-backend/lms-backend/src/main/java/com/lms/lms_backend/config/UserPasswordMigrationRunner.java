package com.lms.lms_backend.config;

import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.UserRepository;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.ArrayList;
import java.util.List;

@Component
public class UserPasswordMigrationRunner implements ApplicationRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public UserPasswordMigrationRunner(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        List<User> updatedUsers = new ArrayList<>();

        for (User user : userRepository.findAll()) {
            String password = user.getPassword();

            if (password == null || password.isBlank() || isBcryptHash(password)) {
                continue;
            }

            user.setPassword(passwordEncoder.encode(password));
            updatedUsers.add(user);
        }

        if (!updatedUsers.isEmpty()) {
            userRepository.saveAll(updatedUsers);
        }
    }

    private boolean isBcryptHash(String password) {
        return password.startsWith("$2a$")
                || password.startsWith("$2b$")
                || password.startsWith("$2y$");
    }
}
