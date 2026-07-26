package com.redwan.schoolrestjaxrs.controller;

import com.redwan.schoolrestjaxrs.entity.Student;
import com.redwan.schoolrestjaxrs.service.StudentService;
import jakarta.inject.Inject;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.List;

@Path("/students")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class StudentController {

    @Inject
    private StudentService studentService;

    @GET
    public Response getAllStudents() {
        List<Student> students = studentService.getAllStudents();
        return Response.ok(students).build();
    }

    @GET
    @Path("/{id}")
    public Response getStudentById(@PathParam("id") Long id) {
        return studentService.getStudentById(id)
                .map(student -> Response.ok(student).build())
                .orElse(Response.status(Response.Status.NOT_FOUND)
                        .entity("{\"message\": \"Student not found\"}").build());
    }

    @POST
    public Response createStudent(Student student) {
        if (student.getFirstName() == null || student.getLastName() == null) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"message\": \"First name and last name are required\"}").build();
        }
        Student createdStudent = studentService.createStudent(student);
        return Response.status(Response.Status.CREATED).entity(createdStudent).build();
    }

    @PUT
    @Path("/{id}")
    public Response updateStudent(@PathParam("id") Long id, Student student) {
        if (student.getFirstName() == null || student.getLastName() == null) {
            return Response.status(Response.Status.BAD_REQUEST)
                    .entity("{\"message\": \"First name and last name are required\"}").build();
        }
        return studentService.updateStudent(id, student)
                .map(updated -> Response.ok(updated).build())
                .orElse(Response.status(Response.Status.NOT_FOUND)
                        .entity("{\"message\": \"Student not found\"}").build());
    }

    @DELETE
    @Path("/{id}")
    public Response deleteStudent(@PathParam("id") Long id) {
        boolean deleted = studentService.deleteStudent(id);
        if (deleted) {
            return Response.ok("{\"message\": \"Student deleted successfully\"}").build();
        }
        return Response.status(Response.Status.NOT_FOUND)
                .entity("{\"message\": \"Student not found\"}").build();
    }
}


