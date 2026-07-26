package com.redwan.schoolrestjaxrs.service;

import com.redwan.schoolrestjaxrs.dao.SubjectDAO;
import com.redwan.schoolrestjaxrs.entity.Subject;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;

import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class SubjectService {

    @Inject
    private SubjectDAO subjectDAO;

    public List<Subject> getAllSubjects() {
        return subjectDAO.findAll();
    }

    public Optional<Subject> getSubjectById(Long id) {
        return subjectDAO.findById(id);
    }

    public Subject createSubject(Subject subject) {
        return subjectDAO.save(subject);
    }

    public Optional<Subject> updateSubject(Long id, Subject subject) {
        if (subjectDAO.findById(id).isPresent()) {
            return Optional.of(subjectDAO.update(id, subject));
        }
        return Optional.empty();
    }

    public boolean deleteSubject(Long id) {
        return subjectDAO.delete(id);
    }
}



