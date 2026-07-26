package com.redwan.schoolrestjaxrs.dao;

import com.redwan.schoolrestjaxrs.entity.Subject;
import jakarta.annotation.Resource;
import jakarta.enterprise.context.ApplicationScoped;

import javax.sql.DataSource;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class SubjectDAO {

    @Resource(lookup = "java:/schoolDS")
    private DataSource dataSource;

    public List<Subject> findAll() {
        List<Subject> subjects = new ArrayList<>();
        String sql = "SELECT id, name, code, description, credits FROM subjects";

        try (Connection conn = dataSource.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {

            while (rs.next()) {
                subjects.add(mapResultSetToSubject(rs));
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching subjects", e);
        }
        return subjects;
    }

    public Optional<Subject> findById(Long id) {
        String sql = "SELECT id, name, code, description, credits FROM subjects WHERE id = ?";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, id);
            ResultSet rs = stmt.executeQuery();

            if (rs.next()) {
                return Optional.of(mapResultSetToSubject(rs));
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching subject", e);
        }
        return Optional.empty();
    }

    public Subject save(Subject subject) {
        String sql = "INSERT INTO subjects (name, code, description, credits) VALUES (?, ?, ?, ?)";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            stmt.setString(1, subject.getName());
            stmt.setString(2, subject.getCode());
            stmt.setString(3, subject.getDescription());
            stmt.setInt(4, subject.getCredits());

            stmt.executeUpdate();

            ResultSet keys = stmt.getGeneratedKeys();
            if (keys.next()) {
                subject.setId(keys.getLong(1));
            }

            return subject;
        } catch (SQLException e) {
            throw new RuntimeException("Error saving subject", e);
        }
    }

    public Subject update(Long id, Subject subject) {
        String sql = "UPDATE subjects SET name = ?, code = ?, description = ?, credits = ? WHERE id = ?";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, subject.getName());
            stmt.setString(2, subject.getCode());
            stmt.setString(3, subject.getDescription());
            stmt.setInt(4, subject.getCredits());
            stmt.setLong(5, id);

            stmt.executeUpdate();
            subject.setId(id);
            return subject;
        } catch (SQLException e) {
            throw new RuntimeException("Error updating subject", e);
        }
    }

    public boolean delete(Long id) {
        String sql = "DELETE FROM subjects WHERE id = ?";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new RuntimeException("Error deleting subject", e);
        }
    }

    private Subject mapResultSetToSubject(ResultSet rs) throws SQLException {
        Subject subject = new Subject();
        subject.setId(rs.getLong("id"));
        subject.setName(rs.getString("name"));
        subject.setCode(rs.getString("code"));
        subject.setDescription(rs.getString("description"));
        subject.setCredits(rs.getInt("credits"));
        return subject;
    }
}



