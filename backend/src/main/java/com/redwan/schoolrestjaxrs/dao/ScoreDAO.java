package com.redwan.schoolrestjaxrs.dao;

import com.redwan.schoolrestjaxrs.entity.Score;
import jakarta.annotation.Resource;
import jakarta.enterprise.context.ApplicationScoped;

import javax.sql.DataSource;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class ScoreDAO {

    @Resource(lookup = "java:/schoolDS")
    private DataSource dataSource;

    public List<Score> findAll() {
        List<Score> scores = new ArrayList<>();
        String sql = "SELECT id, student_id, subject_id, score, exam_date, exam_type FROM scores";

        try (Connection conn = dataSource.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {

            while (rs.next()) {
                scores.add(mapResultSetToScore(rs));
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching scores", e);
        }
        return scores;
    }

    public Optional<Score> findById(Long id) {
        String sql = "SELECT id, student_id, subject_id, score, exam_date, exam_type FROM scores WHERE id = ?";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, id);
            ResultSet rs = stmt.executeQuery();

            if (rs.next()) {
                return Optional.of(mapResultSetToScore(rs));
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching score", e);
        }
        return Optional.empty();
    }

    public List<Score> findByStudentId(Long studentId) {
        List<Score> scores = new ArrayList<>();
        String sql = "SELECT id, student_id, subject_id, score, exam_date, exam_type FROM scores WHERE student_id = ?";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, studentId);
            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {
                scores.add(mapResultSetToScore(rs));
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching scores by student", e);
        }
        return scores;
    }

    public List<Score> findBySubjectId(Long subjectId) {
        List<Score> scores = new ArrayList<>();
        String sql = "SELECT id, student_id, subject_id, score, exam_date, exam_type FROM scores WHERE subject_id = ?";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, subjectId);
            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {
                scores.add(mapResultSetToScore(rs));
            }
        } catch (SQLException e) {
            throw new RuntimeException("Error fetching scores by subject", e);
        }
        return scores;
    }

    public Score save(Score score) {
        String sql = "INSERT INTO scores (student_id, subject_id, score, exam_date, exam_type) VALUES (?, ?, ?, ?, ?)";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            stmt.setLong(1, score.getStudentId());
            stmt.setLong(2, score.getSubjectId());
            stmt.setDouble(3, score.getScore());
            stmt.setString(4, score.getExamDate());
            stmt.setString(5, score.getExamType());

            stmt.executeUpdate();

            ResultSet keys = stmt.getGeneratedKeys();
            if (keys.next()) {
                score.setId(keys.getLong(1));
            }

            return score;
        } catch (SQLException e) {
            throw new RuntimeException("Error saving score", e);
        }
    }

    public Score update(Long id, Score score) {
        String sql = "UPDATE scores SET student_id = ?, subject_id = ?, score = ?, exam_date = ?, exam_type = ? WHERE id = ?";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, score.getStudentId());
            stmt.setLong(2, score.getSubjectId());
            stmt.setDouble(3, score.getScore());
            stmt.setString(4, score.getExamDate());
            stmt.setString(5, score.getExamType());
            stmt.setLong(6, id);

            stmt.executeUpdate();
            score.setId(id);
            return score;
        } catch (SQLException e) {
            throw new RuntimeException("Error updating score", e);
        }
    }

    public boolean delete(Long id) {
        String sql = "DELETE FROM scores WHERE id = ?";

        try (Connection conn = dataSource.getConnection();
             PreparedStatement stmt = conn.prepareStatement(sql)) {

            stmt.setLong(1, id);
            return stmt.executeUpdate() > 0;
        } catch (SQLException e) {
            throw new RuntimeException("Error deleting score", e);
        }
    }

    private Score mapResultSetToScore(ResultSet rs) throws SQLException {
        Score score = new Score();
        score.setId(rs.getLong("id"));
        score.setStudentId(rs.getLong("student_id"));
        score.setSubjectId(rs.getLong("subject_id"));
        score.setScore(rs.getDouble("score"));
        score.setExamDate(rs.getString("exam_date"));
        score.setExamType(rs.getString("exam_type"));
        return score;
    }
}



