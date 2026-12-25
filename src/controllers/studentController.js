import { randomUUID } from 'node:crypto';
import { errorResponse, successResponse } from '../utils/response.js';

const requiredFields = ['firstName', 'lastName', 'email', 'department', 'year'];
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validateStudent(body) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return { message: 'Request body must be a JSON object' };
  }

  const student = {};
  for (const field of requiredFields) {
    const value = body[field];
    if (value === undefined || value === null || value === '') {
      return { message: `${field} is required` };
    }

    if (field === 'year') {
      if (!Number.isInteger(value) || value < 1 || value > 6) {
        return { message: 'year must be an integer between 1 and 6' };
      }
      student.year = value;
      continue;
    }

    if (typeof value !== 'string' || value.trim().length === 0) {
      return { message: `${field} must be a non-empty string` };
    }
    student[field] = value.trim();
  }

  student.email = student.email.toLowerCase();
  if (!emailPattern.test(student.email)) {
    return { message: 'email must be a valid email address' };
  }

  return { student };
}

function sendValidationError(res, message) {
  return res.status(400).json(errorResponse(message));
}

export function createStudentController(students) {
  function getStudents(_req, res) {
    return res.status(200).json(
      successResponse('Students retrieved successfully', students)
    );
  }

  function getStudent(req, res) {
    const student = students.find((item) => item.id === req.params.id);
    if (!student) {
      return res.status(404).json(errorResponse('Student not found'));
    }

    return res.status(200).json(
      successResponse('Student retrieved successfully', student)
    );
  }

  function createStudent(req, res) {
    const { student, message } = validateStudent(req.body);
    if (message) {
      return sendValidationError(res, message);
    }

    const emailExists = students.some((item) => item.email === student.email);
    if (emailExists) {
      return res.status(409).json(
        errorResponse('A student with this email address already exists')
      );
    }

    const now = new Date().toISOString();
    const createdStudent = {
      id: randomUUID(),
      ...student,
      createdAt: now,
      updatedAt: now
    };
    students.push(createdStudent);

    return res.status(201).json(
      successResponse('Student created successfully', createdStudent)
    );
  }

  function updateStudent(req, res) {
    const index = students.findIndex((item) => item.id === req.params.id);
    if (index === -1) {
      return res.status(404).json(errorResponse('Student not found'));
    }

    const { student, message } = validateStudent(req.body);
    if (message) {
      return sendValidationError(res, message);
    }

    const emailExists = students.some(
      (item) => item.email === student.email && item.id !== req.params.id
    );
    if (emailExists) {
      return res.status(409).json(
        errorResponse('A student with this email address already exists')
      );
    }

    const existingStudent = students[index];
    const updatedStudent = {
      ...existingStudent,
      ...student,
      updatedAt: new Date().toISOString()
    };
    students[index] = updatedStudent;

    return res.status(200).json(
      successResponse('Student updated successfully', updatedStudent)
    );
  }

  function deleteStudent(req, res) {
    const index = students.findIndex((item) => item.id === req.params.id);
    if (index === -1) {
      return res.status(404).json(errorResponse('Student not found'));
    }

    students.splice(index, 1);
    return res.status(200).json(
      successResponse('Student deleted successfully')
    );
  }

  return { getStudents, getStudent, createStudent, updateStudent, deleteStudent };
}
