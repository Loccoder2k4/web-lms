package com.lms.lms_backend.service;

import com.lms.lms_backend.entity.Chapter;
import com.lms.lms_backend.entity.Classroom;
import com.lms.lms_backend.entity.Course;
import com.lms.lms_backend.entity.CourseClass;
import com.lms.lms_backend.entity.Lesson;
import com.lms.lms_backend.entity.Quiz;
import com.lms.lms_backend.entity.Resource;
import com.lms.lms_backend.entity.User;
import com.lms.lms_backend.repository.CourseClassRepository;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
public class CourseAccessService {

    private final CourseClassRepository courseClassRepository;

    public CourseAccessService(CourseClassRepository courseClassRepository) {
        this.courseClassRepository = courseClassRepository;
    }

    public boolean isAdmin(User user) {
        return user != null && user.getRole() != null && "ROLE_ADMIN".equals(user.getRole().getName());
    }

    public boolean isTeacher(User user) {
        return user != null && user.getRole() != null && "ROLE_TEACHER".equals(user.getRole().getName());
    }

    public boolean isStudent(User user) {
        return user != null && user.getRole() != null && "ROLE_STUDENT".equals(user.getRole().getName());
    }

    public String getRoleName(User user) {
        return user != null && user.getRole() != null ? user.getRole().getName() : null;
    }

    public boolean canAccessCourse(User user, Course course) {
        if (user == null || course == null) {
            return false;
        }

        if (isAdmin(user) || isAssignedTeacher(user, course)) {
            return true;
        }

        if (course.isPublic()) {
            return true;
        }

        if (!isStudent(user)) {
            return false;
        }

        return isStudentEnrolledInCourse(user, course);
    }

    public boolean canViewAllStudents(User user, Course course) {
        return user != null && course != null && (isAdmin(user) || isAssignedTeacher(user, course));
    }

    public boolean canManageCourse(User user, Course course) {
        return user != null && course != null && (isAdmin(user) || isAssignedTeacher(user, course));
    }

    public boolean isAssignedTeacher(User user, Course course) {
        if (user == null || course == null || !isTeacher(user) && !isAdmin(user)) {
            return false;
        }

        if (course.getTeacher() != null && course.getTeacher().getId().equals(user.getId())) {
            return true;
        }

        return courseClassRepository.existsByCourseIdAndTeacherId(course.getId(), user.getId());
    }

    public boolean canAccessLesson(User user, Lesson lesson) {
        if (user == null || lesson == null) {
            return false;
        }

        Course course = getOwningCourse(lesson);
        if (course != null) {
            return canAccessCourse(user, course);
        }

        Chapter chapter = lesson.getChapter();
        if (chapter == null || chapter.getCourseClass() == null) {
            return false;
        }

        CourseClass courseClass = chapter.getCourseClass();

        if (isAdmin(user)) {
            return true;
        }

        if (courseClass.getTeacher() != null && courseClass.getTeacher().getId().equals(user.getId())) {
            return true;
        }

        return isStudent(user)
                && user.getClassroom() != null
                && courseClass.getClassroom() != null
                && courseClass.getClassroom().getId().equals(user.getClassroom().getId());
    }

    public Course getOwningCourse(Chapter chapter) {
        if (chapter == null) {
            return null;
        }

        if (chapter.getCourse() != null) {
            return chapter.getCourse();
        }

        if (chapter.getCourseClass() != null) {
            return chapter.getCourseClass().getCourse();
        }

        return null;
    }

    public Course getOwningCourse(Lesson lesson) {
        return lesson == null ? null : getOwningCourse(lesson.getChapter());
    }

    public Course getOwningCourse(Resource resource) {
        return resource == null ? null : getOwningCourse(resource.getLesson());
    }

    public boolean canManageLesson(User user, Lesson lesson) {
        return canManageCourse(user, getOwningCourse(lesson));
    }

    public boolean canManageChapter(User user, Chapter chapter) {
        return canManageCourse(user, getOwningCourse(chapter));
    }

    public boolean canManageResource(User user, Resource resource) {
        return canManageCourse(user, getOwningCourse(resource));
    }

    public boolean canAccessQuiz(User user, Quiz quiz) {
        return quiz != null && canAccessLesson(user, quiz.getLesson());
    }

    public boolean canManageQuiz(User user, Quiz quiz) {
        return quiz != null && canManageLesson(user, quiz.getLesson());
    }

    public boolean isStudentEnrolledInCourse(User student, Course course) {
        Classroom classroom = student != null ? student.getClassroom() : null;
        Set<Classroom> courseClassrooms = course != null ? course.getClassrooms() : null;

        if (classroom == null || courseClassrooms == null || courseClassrooms.isEmpty()) {
            return false;
        }

        return courseClassrooms.stream()
                .anyMatch(courseClassroom -> courseClassroom.getId().equals(classroom.getId()));
    }
}
