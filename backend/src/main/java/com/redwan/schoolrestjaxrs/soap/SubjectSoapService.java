package com.redwan.schoolrestjaxrs.soap;

import com.redwan.schoolrestjaxrs.entity.Subject;
import com.redwan.schoolrestjaxrs.service.SubjectService;
import jakarta.inject.Inject;
import jakarta.jws.WebMethod;
import jakarta.jws.WebParam;
import jakarta.jws.WebService;
import java.util.List;

@WebService(serviceName = "SubjectService")
public class SubjectSoapService {

    @Inject
    private SubjectService subjectService;

    @WebMethod
    public List<Subject> getAllSubjects() {
        return subjectService.getAllSubjects();
    }

    @WebMethod
    public Subject getSubjectById(@WebParam(name = "id") Long id) {
        return subjectService.getSubjectById(id).orElse(null);
    }

    @WebMethod
    public Subject createSubject(@WebParam(name = "subject") Subject subject) {
        return subjectService.createSubject(subject);
    }

    @WebMethod
    public Subject updateSubject(@WebParam(name = "id") Long id, @WebParam(name = "subject") Subject subject) {
        return subjectService.updateSubject(id, subject).orElse(null);
    }

    @WebMethod
    public boolean deleteSubject(@WebParam(name = "id") Long id) {
        return subjectService.deleteSubject(id);
    }
}

