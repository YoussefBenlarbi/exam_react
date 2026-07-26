package com.redwan.schoolrestjaxrs.soap;

import com.redwan.schoolrestjaxrs.entity.Student;
import com.redwan.schoolrestjaxrs.service.StudentService;
import jakarta.inject.Inject;
import jakarta.jws.WebMethod;
import jakarta.jws.WebParam;
import jakarta.jws.WebService;
import java.util.List;

@WebService(serviceName = "StudentService")
public class StudentSoapService {

    @Inject
    private StudentService studentService;

    @WebMethod
    public List<Student> getAllStudents() {
        return studentService.getAllStudents();
    }

    @WebMethod
    public Student getStudentById(@WebParam(name = "id") Long id) {
        return studentService.getStudentById(id).orElse(null);
    }

    @WebMethod
    public Student createStudent(@WebParam(name = "student") Student student) {
        return studentService.createStudent(student);
    }

    @WebMethod
    public Student updateStudent(@WebParam(name = "id") Long id, @WebParam(name = "student") Student student) {
        return studentService.updateStudent(id, student).orElse(null);
    }

    @WebMethod
    public boolean deleteStudent(@WebParam(name = "id") Long id) {
        return studentService.deleteStudent(id);
    }
}

