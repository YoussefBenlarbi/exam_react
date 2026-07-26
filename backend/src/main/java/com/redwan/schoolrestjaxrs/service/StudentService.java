package com.redwan.schoolrestjaxrs.service;

import com.redwan.schoolrestjaxrs.dao.StudentDAO;
import com.redwan.schoolrestjaxrs.entity.Student;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class StudentService {

    @Inject
    private StudentDAO studentDAO;

    public List<Student> getAllStudents() {
        return studentDAO.findAll();
    }

    public Optional<Student> getStudentById(Long id) {
        return studentDAO.findById(id);
    }

    public Student createStudent(Student student) {
        return studentDAO.save(student);
    }

    public Optional<Student> updateStudent(Long id, Student student) {
        if (studentDAO.findById(id).isPresent()) {
            return Optional.of(studentDAO.update(id, student));
        }
        return Optional.empty();
    }

    public boolean deleteStudent(Long id) {
        return studentDAO.delete(id);
    }
}



