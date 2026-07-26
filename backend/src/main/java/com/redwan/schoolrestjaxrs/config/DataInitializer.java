package com.redwan.schoolrestjaxrs.config;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.Resource;
import jakarta.enterprise.context.ApplicationScoped;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.Statement;

@ApplicationScoped
public class DataInitializer {

    @Resource(lookup = "java:/schoolDS")
    private DataSource dataSource;

    @PostConstruct
    public void init() {
        try {
            createTables();
            insertSampleData();
        } catch (Exception e) {
            throw new RuntimeException("Failed to initialize database", e);
        }
    }

    private void createTables() throws Exception {
        try (Connection conn = dataSource.getConnection();
             Statement stmt = conn.createStatement()) {

            stmt.execute("CREATE TABLE IF NOT EXISTS students (" +
                    "id BIGINT AUTO_INCREMENT PRIMARY KEY," +
                    "first_name VARCHAR(100) NOT NULL," +
                    "last_name VARCHAR(100) NOT NULL," +
                    "email VARCHAR(150) UNIQUE," +
                    "date_of_birth VARCHAR(20))");

            stmt.execute("CREATE TABLE IF NOT EXISTS subjects (" +
                    "id BIGINT AUTO_INCREMENT PRIMARY KEY," +
                    "name VARCHAR(100) NOT NULL," +
                    "code VARCHAR(50) UNIQUE NOT NULL," +
                    "description TEXT," +
                    "credits INT)");

            stmt.execute("CREATE TABLE IF NOT EXISTS scores (" +
                    "id BIGINT AUTO_INCREMENT PRIMARY KEY," +
                    "student_id BIGINT NOT NULL," +
                    "subject_id BIGINT NOT NULL," +
                    "score DOUBLE NOT NULL," +
                    "exam_date VARCHAR(20)," +
                    "exam_type VARCHAR(50))");
        }
    }

    private void insertSampleData() throws Exception {
        try (Connection conn = dataSource.getConnection()) {

            ResultSet rs = conn.createStatement().executeQuery("SELECT COUNT(*) FROM students");
            rs.next();
            if (rs.getInt(1) > 0) {
                return;
            }

            PreparedStatement stmt = conn.prepareStatement(
                    "INSERT INTO students (first_name, last_name, email, date_of_birth) VALUES (?, ?, ?, ?)");

            stmt.setString(1, "John");
            stmt.setString(2, "Doe");
            stmt.setString(3, "john.doe@example.com");
            stmt.setString(4, "2000-01-15");
            stmt.executeUpdate();

            stmt.setString(1, "Jane");
            stmt.setString(2, "Smith");
            stmt.setString(3, "jane.smith@example.com");
            stmt.setString(4, "1999-05-20");
            stmt.executeUpdate();

            stmt = conn.prepareStatement(
                    "INSERT INTO subjects (name, code, description, credits) VALUES (?, ?, ?, ?)");

            stmt.setString(1, "Mathematics");
            stmt.setString(2, "MATH101");
            stmt.setString(3, "Introduction to Mathematics");
            stmt.setInt(4, 3);
            stmt.executeUpdate();

            stmt.setString(1, "Physics");
            stmt.setString(2, "PHY101");
            stmt.setString(3, "Introduction to Physics");
            stmt.setInt(4, 4);
            stmt.executeUpdate();

            stmt = conn.prepareStatement(
                    "INSERT INTO scores (student_id, subject_id, score, exam_date, exam_type) VALUES (?, ?, ?, ?, ?)");

            stmt.setLong(1, 1L);
            stmt.setLong(2, 1L);
            stmt.setDouble(3, 85.5);
            stmt.setString(4, "2026-01-15");
            stmt.setString(5, "MIDTERM");
            stmt.executeUpdate();

            stmt.setLong(1, 1L);
            stmt.setLong(2, 2L);
            stmt.setDouble(3, 92.0);
            stmt.setString(4, "2026-01-20");
            stmt.setString(5, "FINAL");
            stmt.executeUpdate();
        }
    }
}



