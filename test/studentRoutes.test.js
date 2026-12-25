import assert from 'node:assert/strict';
import { after, beforeEach, describe, it } from 'node:test';
import request from 'supertest';
import { createApp } from '../src/app.js';

const students = [];
const app = createApp({ students });
const seededApp = createApp();

const validStudent = {
  firstName: 'Abebe',
  lastName: 'Kebede',
  email: 'abebe.kebede@example.edu.et',
  department: 'Software Engineering',
  year: 2
};

beforeEach(() => {
  students.splice(0, students.length);
});

after(() => {
  students.splice(0, students.length);
});

describe('Student endpoints', () => {
  it('creates a student and generates an ID and timestamps', async () => {
    const response = await request(app)
      .post('/api/students')
      .send(validStudent);
    const secondResponse = await request(app)
      .post('/api/students')
      .send({ ...validStudent, email: 'second.student@example.edu.et' });

    assert.equal(response.status, 201);
    assert.equal(response.body.success, true);
    assert.equal(response.body.data.email, validStudent.email);
    assert.ok(response.body.data.id);
    assert.match(
      response.body.data.id,
      /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i
    );
    assert.ok(response.body.data.createdAt);
    assert.ok(Number.isFinite(Date.parse(response.body.data.createdAt)));
    assert.equal(response.body.data.updatedAt, response.body.data.createdAt);
    assert.notEqual(response.body.data.id, secondResponse.body.data.id);
  });

  it('rejects missing required fields and invalid field values', async () => {
    const missing = await request(app)
      .post('/api/students')
      .send({ firstName: 'Abebe' });
    const invalidEmail = await request(app)
      .post('/api/students')
      .send({ ...validStudent, email: 'not-an-email' });
    const invalidYear = await request(app)
      .post('/api/students')
      .send({ ...validStudent, year: 7 });
    const invalidString = await request(app)
      .post('/api/students')
      .send({ ...validStudent, firstName: 42 });

    assert.equal(missing.status, 400);
    assert.match(missing.body.message, /lastName is required/);
    assert.equal(invalidEmail.status, 400);
    assert.equal(invalidYear.status, 400);
    assert.equal(invalidString.status, 400);
  });

  it('rejects duplicate emails regardless of letter case', async () => {
    students.push({ id: 'existing-id', email: validStudent.email });

    const response = await request(app)
      .post('/api/students')
      .send({ ...validStudent, email: validStudent.email.toUpperCase() });

    assert.equal(response.status, 409);
    assert.equal(response.body.success, false);
  });

  it('lists students and returns an empty array when there are none', async () => {
    const emptyResponse = await request(app).get('/api/students');
    assert.equal(emptyResponse.status, 200);
    assert.deepEqual(emptyResponse.body.data, []);

    students.push({ id: 'student-1', firstName: 'Hana' });
    const response = await request(app).get('/api/students');
    assert.equal(response.status, 200);
    assert.equal(response.body.data.length, 1);
  });

  it('starts with sample students that have unique IDs and emails', async () => {
    const response = await request(seededApp).get('/api/students');
    const seededStudents = response.body.data;

    assert.equal(response.status, 200);
    assert.ok(seededStudents.length > 0);
    assert.equal(
      new Set(seededStudents.map((student) => student.id)).size,
      seededStudents.length
    );
    assert.equal(
      new Set(seededStudents.map((student) => student.email.toLowerCase())).size,
      seededStudents.length
    );
  });

  it('retrieves one student and returns 404 when it does not exist', async () => {
    students.push({ id: 'student-1', firstName: 'Hana' });

    const found = await request(app).get('/api/students/student-1');
    const missing = await request(app).get('/api/students/unknown');
    const missingUpdate = await request(app)
      .put('/api/students/unknown')
      .send(validStudent);

    assert.equal(found.status, 200);
    assert.equal(found.body.data.firstName, 'Hana');
    assert.equal(missing.status, 404);
    assert.equal(missing.body.success, false);
    assert.equal(missingUpdate.status, 404);
  });

  it('updates student data while preserving its ID and creation timestamp', async () => {
    const original = {
      id: 'student-1',
      ...validStudent,
      createdAt: '2025-01-01T00:00:00.000Z',
      updatedAt: '2025-01-01T00:00:00.000Z'
    };
    students.push(original);

    const response = await request(app)
      .put('/api/students/student-1')
      .send({ ...validStudent, department: 'Computer Science' });

    assert.equal(response.status, 200);
    assert.equal(response.body.data.id, original.id);
    assert.equal(response.body.data.createdAt, original.createdAt);
    assert.equal(response.body.data.department, 'Computer Science');
    assert.notEqual(response.body.data.updatedAt, original.updatedAt);
  });

  it('rejects invalid updates and duplicate emails', async () => {
    students.push(
      { id: 'student-1', ...validStudent },
      { id: 'student-2', ...validStudent, email: 'other@example.edu.et' }
    );

    const invalid = await request(app)
      .put('/api/students/student-1')
      .send({ ...validStudent, year: 0 });
    const missingField = await request(app)
      .put('/api/students/student-1')
      .send({ ...validStudent, department: undefined });
    const duplicate = await request(app)
      .put('/api/students/student-1')
      .send({ ...validStudent, email: 'OTHER@example.edu.et' });

    assert.equal(invalid.status, 400);
    assert.equal(missingField.status, 400);
    assert.equal(duplicate.status, 409);
  });

  it('deletes a student and returns 404 for a missing student', async () => {
    students.push({ id: 'student-1' });

    const deleted = await request(app).delete('/api/students/student-1');
    const missing = await request(app).delete('/api/students/student-1');

    assert.equal(deleted.status, 200);
    assert.equal(deleted.body.success, true);
    assert.equal(missing.status, 404);
  });

  it('returns JSON errors for invalid JSON and unknown endpoints', async () => {
    const invalidJson = await request(app)
      .post('/api/students')
      .set('Content-Type', 'application/json')
      .send('{"firstName":');
    const missingBody = await request(app)
      .post('/api/students')
      .set('Content-Type', 'application/json');
    const unknown = await request(app).get('/api/unknown');

    assert.equal(invalidJson.status, 400);
    assert.equal(invalidJson.body.success, false);
    assert.equal(missingBody.status, 400);
    assert.equal(missingBody.body.success, false);
    assert.equal(unknown.status, 404);
    assert.equal(unknown.body.message, 'Endpoint not found');
  });

  it('returns a generic JSON response for unexpected server errors', async () => {
    let loggedError;
    const originalConsoleError = console.error;
    console.error = (error) => {
      loggedError = error;
    };

    try {
      const brokenStudents = new Proxy([], {
        get(target, property, receiver) {
          if (property === 'find') {
            throw new Error('Sensitive internal detail');
          }
          return Reflect.get(target, property, receiver);
        }
      });
      const response = await request(createApp({ students: brokenStudents }))
        .get('/api/students/student-1');

      assert.equal(response.status, 500);
      assert.deepEqual(response.body, {
        success: false,
        message: 'An unexpected server error occurred'
      });
      assert.ok(loggedError instanceof Error);
      assert.doesNotMatch(
        JSON.stringify(response.body),
        /Sensitive internal detail|stack/i
      );
    } finally {
      console.error = originalConsoleError;
    }
  });
});
