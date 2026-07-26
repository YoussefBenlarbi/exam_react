package com.redwan.schoolrestjaxrs.service;

import com.redwan.schoolrestjaxrs.dao.ScoreDAO;
import com.redwan.schoolrestjaxrs.entity.Score;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class ScoreService {

    @Inject
    private ScoreDAO scoreDAO;

    public List<Score> getAllScores() {
        return scoreDAO.findAll();
    }

    public Optional<Score> getScoreById(Long id) {
        return scoreDAO.findById(id);
    }

    public List<Score> getScoresByStudentId(Long studentId) {
        return scoreDAO.findByStudentId(studentId);
    }

    public List<Score> getScoresBySubjectId(Long subjectId) {
        return scoreDAO.findBySubjectId(subjectId);
    }

    public Score createScore(Score score) {
        return scoreDAO.save(score);
    }

    public Optional<Score> updateScore(Long id, Score score) {
        if (scoreDAO.findById(id).isPresent()) {
            return Optional.of(scoreDAO.update(id, score));
        }
        return Optional.empty();
    }

    public boolean deleteScore(Long id) {
        return scoreDAO.delete(id);
    }
}



