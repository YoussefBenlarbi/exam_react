package com.redwan.schoolrestjaxrs.controller;

import com.redwan.schoolrestjaxrs.entity.Score;
import com.redwan.schoolrestjaxrs.service.ScoreService;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.List;

@Path("/scores")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ScoreController {

    @Inject
    private ScoreService scoreService;

    @GET
    public Response getAllScores() {
        List<Score> scores = scoreService.getAllScores();
        return Response.ok(scores).build();
    }

    @GET
    @Path("/{id}")
    public Response getScoreById(@PathParam("id") Long id) {
        return scoreService.getScoreById(id)
                .map(score -> Response.ok(score).build())
                .orElse(Response.status(Response.Status.NOT_FOUND)
                        .entity("{\"message\": \"Score not found\"}").build());
    }

    @GET
    @Path("/student/{studentId}")
    public Response getScoresByStudentId(@PathParam("studentId") Long studentId) {
        List<Score> scores = scoreService.getScoresByStudentId(studentId);
        return Response.ok(scores).build();
    }

    @GET
    @Path("/subject/{subjectId}")
    public Response getScoresBySubjectId(@PathParam("subjectId") Long subjectId) {
        List<Score> scores = scoreService.getScoresBySubjectId(subjectId);
        return Response.ok(scores).build();
    }

    @POST
    public Response createScore(Score score) {
        if (score.getStudentId() == null || score.getSubjectId() == null || score.getScore() == null) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"message\": \"Student ID, Subject ID, and score are required\"}").build();
        }
        Score createdScore = scoreService.createScore(score);
        return Response.status(Response.Status.CREATED).entity(createdScore).build();
    }

    @PUT
    @Path("/{id}")
    public Response updateScore(@PathParam("id") Long id, Score score) {
        if (score.getStudentId() == null || score.getSubjectId() == null || score.getScore() == null) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"message\": \"Student ID, Subject ID, and score are required\"}").build();
        }
        return scoreService.updateScore(id, score)
                .map(updated -> Response.ok(updated).build())
                .orElse(Response.status(Response.Status.NOT_FOUND)
                        .entity("{\"message\": \"Score not found\"}").build());
    }

    @DELETE
    @Path("/{id}")
    public Response deleteScore(@PathParam("id") Long id) {
        boolean deleted = scoreService.deleteScore(id);
        if (deleted) {
            return Response.ok("{\"message\": \"Score deleted successfully\"}").build();
        }
        return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"message\": \"Score not found\"}").build();
    }
}


