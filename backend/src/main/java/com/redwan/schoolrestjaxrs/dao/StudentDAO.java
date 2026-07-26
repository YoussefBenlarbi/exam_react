package com.redwan.schoolrestjaxrs.dao;

import com.redwan.schoolrestjaxrs.entity.Student;
import jakarta.annotation.Resource;
import jakarta.enterprise.context.ApplicationScoped;

import javax.sql.DataSource;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class StudentDAO {

    @Resource(lookup = "java:/schoolDS")
    private DataSource dataSource;

    public List<Student> findAll() {
        List<Student> students = new ArrayList<>();
        String sql = "SELECT id, first_name, last_name, email, date_of_birth FROM students";

        try (Connection conn = dataSource.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {

            while (rs.next()) {
                students.add(mapResultSetToStudent(rs));
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching students", e);
        }
        return students;
    }

    public Optional<Student> findById(Long id) {
        String sql = "SELECT id, first_name, last_name, email, date_of_birth FROM students WHERE id = ?";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, id);
            ResultSet rs = stmt.executeQuery();

            if (rs.next()) {
                return Optional.of(mapResultSetToStudent(rs));
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching student", e);
        }
        return Optional.empty();
    }

    public Student save(Student student) {
        String sql = "INSERT INTO students (first_name, last_name, email, date_of_birth) VALUES (?, ?, ?, ?)";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            stmt.setString(1, student.getFirstName());
            stmt.setString(2, student.getLastName());
            stmt.setString(3, student.getEmail());
            stmt.setString(4, student.getDateOfBirth());

            stmt.executeUpdate();

            ResultSet keys = stmt.getGeneratedKeys();
            if (keys.next()) {
                student.setId(keys.getLong(1));
            }

            return student;
        } catch (SQLException e) {
            throw new RuntimeException("Error saving student", e);
        }
    }

    public Student update(Long id, Student student) {
        String sql = "UPDATE students SET first_name = ?, last_name = ?, email = ?, date_of_birth = ? WHERE id = ?";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setString(1, student.getFirstName());
            stmt.setString(2, student.getLastName());
            stmt.setString(3, student.getEmail());
            stmt.setString(4, student.getDateOfBirth());
            stmt.setLong(5, id);

            stmt.executeUpdate();
            student.setId(id);
            return student;
        } catch (SQLException e) {
            throw new RuntimeException("Error updating student", e);
        }
    }

    public boolean delete(Long id) {
        String sql = "DELETE FROM students WHERE id = ?";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new RuntimeException("Error deleting student", e);
        }
    }

    private Student mapResultSetToStudent(ResultSet rs) throws SQLException {
        Student student = new Student();
        student.setId(rs.getLong("id"));
        student.setFirstName(rs.getString("first_name"));
        student.setLastName(rs.getString("last_name"));
        student.setEmail(rs.getString("email"));
        student.setDateOfBirth(rs.getString("date_of_birth"));
        return student;
    }
}



