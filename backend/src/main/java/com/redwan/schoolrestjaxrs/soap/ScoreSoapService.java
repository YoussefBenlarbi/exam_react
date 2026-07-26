package com.redwan.schoolrestjaxrs.soap;

import com.redwan.schoolrestjaxrs.entity.Score;
import com.redwan.schoolrestjaxrs.service.ScoreService;
import jakarta.inject.Inject;
import jakarta.jws.WebMethod;
import jakarta.jws.WebParam;
import jakarta.jws.WebService;
import java.util.List;

@WebService(serviceName = "ScoreService")
public class ScoreSoapService {

    @Inject
    private ScoreService scoreService;

    @WebMethod
    public List<Score> getAllScores() {
        return scoreService.getAllScores();
    }

    @WebMethod
    public Score getScoreById(@WebParam(name = "id") Long id) {
        return scoreService.getScoreById(id).orElse(null);
    }

    @WebMethod
    public List<Score> getScoresByStudentId(@WebParam(name = "studentId") Long studentId) {
        return scoreService.getScoresByStudentId(studentId);
    }

    @WebMethod
    public List<Score> getScoresBySubjectId(@WebParam(name = "subjectId") Long subjectId) {
        return scoreService.getScoresBySubjectId(subjectId);
    }

    @WebMethod
    public Score createScore(@WebParam(name = "score") Score score) {
        return scoreService.createScore(score);
    }

    @WebMethod
    public Score updateScore(@WebParam(name = "id") Long id, @WebParam(name = "score") Score score) {
        return scoreService.updateScore(id, score).orElse(null);
    }

    @WebMethod
    public boolean deleteScore(@WebParam(name = "id") Long id) {
        return scoreService.deleteScore(id);
    }
}

