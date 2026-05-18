package com.lms.lms_backend.config;

import com.lms.lms_backend.security.JwtAuthenticationFilter;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import jakarta.servlet.http.HttpServletResponse;
import java.util.List;
@Configuration
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CorsProperties corsProperties;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter,
                          CorsProperties corsProperties) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
        this.corsProperties = corsProperties;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .csrf(csrf -> csrf.disable())
                .cors(Customizer.withDefaults())
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/users/login").permitAll()
                        .requestMatchers("/uploads/**").permitAll()
                        .requestMatchers("/api/auth/**").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/users/admin").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/users/admin/*").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/users/admin/create").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/users/create-by-admin/*").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/admin/enrollments/add").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/admin/course-classes/assign").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/admin/course-classes/semesters").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/admin/course-classes/semesters/create").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/classrooms").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/classrooms/*/add-student").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/comments/course/*").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/comments/post").authenticated()
                        .requestMatchers("/api/forum-exam-posts/**").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/comment-lessons/lesson/*").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/comment-lessons/lesson/*").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/comment-lessons/lesson/*/user/*").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/admin/course-classes/student/me").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/admin/course-classes/student/*").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/admin/course-classes/teacher/me").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/admin/course-classes/teacher/*").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/courses/classified/**").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/courses/*/students").authenticated()
                        .requestMatchers("/api/student/me/**").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/courses").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/api/courses/*").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/api/courses/*/settings").authenticated()
                        .requestMatchers(HttpMethod.DELETE, "/api/courses/*").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/chapters/course/*").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/api/chapters/*").authenticated()
                        .requestMatchers(HttpMethod.DELETE, "/api/chapters/*").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/lessons/chapter/*").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/api/lessons/*").authenticated()
                        .requestMatchers(HttpMethod.DELETE, "/api/lessons/*").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/resources/lesson/*").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/files/upload").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/grades/course/*").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/grades/save").authenticated()
                        .requestMatchers("/api/quizzes/**").authenticated()
                        .anyRequest().permitAll()
                )
                .exceptionHandling(exception -> exception
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"message\":\"Unauthorized\"}");
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json;charset=UTF-8");
                            response.getWriter().write("{\"message\":\"Forbidden\"}");
                        })
                )
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(corsProperties.getAllowedOrigins());
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setExposedHeaders(List.of("Authorization"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
