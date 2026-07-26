package com.redwan.schoolrestjaxrs.controller;

import com.redwan.schoolrestjaxrs.entity.Subject;
import com.redwan.schoolrestjaxrs.service.SubjectService;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.List;

@Path("/subjects")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class SubjectController {

    @Inject
    private SubjectService subjectService;

    @GET
    public Response getAllSubjects() {
        List<Subject> subjects = subjectService.getAllSubjects();
        return Response.ok(subjects).build();
    }

    @GET
    @Path("/{id}")
    public Response getSubjectById(@PathParam("id") Long id) {
        return subjectService.getSubjectById(id)
                .map(subject -> Response.ok(subject).build())
                .orElse(Response.status(Response.Status.NOT_FOUND)
                        .entity("{\"message\": \"Subject not found\"}").build());
    }

    @POST
    public Response createSubject(Subject subject) {
        if (subject.getName() == null || subject.getCode() == null) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"message\": \"Name and code are required\"}").build();
        }
        Subject createdSubject = subjectService.createSubject(subject);
        return Response.status(Response.Status.CREATED).entity(createdSubject).build();
    }

    @PUT
    @Path("/{id}")
    public Response updateSubject(@PathParam("id") Long id, Subject subject) {
        if (subject.getName() == null || subject.getCode() == null) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"message\": \"Name and code are required\"}").build();
        }
        return subjectService.updateSubject(id, subject)
                .map(updated -> Response.ok(updated).build())
                .orElse(Response.status(Response.Status.NOT_FOUND)
                        .entity("{\"message\": \"Subject not found\"}").build());
    }

    @DELETE
    @Path("/{id}")
    public Response deleteSubject(@PathParam("id") Long id) {
        boolean deleted = subjectService.deleteSubject(id);
        if (deleted) {
            return Response.ok("{\"message\": \"Subject deleted successfully\"}").build();
        }
        return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"message\": \"Subject not found\"}").build();
    }
}


