require('dotenv').config();
const bcrypt = require('bcryptjs');

const request = require('supertest');
const app = require('../src/app');
const prisma = require('../src/prisma');

let userToken, adminToken, bookId, reviewId;

beforeAll(async () => {
  await request(app).post('/api/auth/register').send({ email: 'user@test.com', password: '123456' });
  const userLogin = await request(app).post('/api/auth/login').send({ email: 'user@test.com', password: '123456' });
  userToken = userLogin.body.accessToken;

  const hashedPassword = await bcrypt.hash('admin123', 8);
  await prisma.user.create({ 
    data: { email: 'admin@test.com', password: hashedPassword, role: 'ADMIN' } 
  });
  
  const adminLogin = await request(app).post('/api/auth/login').send({ email: 'admin@test.com', password: 'admin123' });
  adminToken = adminLogin.body.accessToken;
});

afterAll(async () => {
  await prisma.review.deleteMany();
  await prisma.book.deleteMany();
  await prisma.user.deleteMany();
  await prisma.$disconnect();
});

test('1. Должен зарегистрировать нового пользователя', async () => {
  const res = await request(app).post('/api/auth/register').send({ email: 'new@test.com', password: '123' });
  expect(res.statusCode).toBe(201);
  expect(res.body).toHaveProperty('email');
});

test('2. Должен залогинить и выдать токены', async () => {
  const res = await request(app).post('/api/auth/login').send({ email: 'user@test.com', password: '123456' });
  expect(res.statusCode).toBe(200);
  expect(res.body).toHaveProperty('accessToken');
});

test('3. Админ может создать книгу', async () => {
  const res = await request(app).post('/api/books').set('Authorization', `Bearer ${adminToken}`).send({ title: 'Test Book', author: 'Author', genre: 'Fiction', year: 2023 });
  expect(res.statusCode).toBe(201);
  bookId = res.body.id;
});

test('4. Обычный юзер НЕ может создать книгу (403 Forbidden)', async () => {
  const res = await request(app).post('/api/books').set('Authorization', `Bearer ${userToken}`).send({ title: 'Fail', author: 'Fail', genre: 'Fail', year: 2023 });
  expect(res.statusCode).toBe(403);
});

test('5. Должен вернуть список книг с пагинацией и фильтрацией', async () => {
  const res = await request(app).get('/api/books?page=1&limit=5&genre=Fiction');
  expect(res.statusCode).toBe(200);
  expect(res.body).toHaveProperty('data');
  expect(res.body).toHaveProperty('total');
});

test('6. Юзер может создать отзыв на книгу', async () => {
  const res = await request(app).post('/api/reviews').set('Authorization', `Bearer ${userToken}`).send({ text: 'Great book!', rating: 5, bookId });
  expect(res.statusCode).toBe(201);
  reviewId = res.body.id;
});

test('7. Чужой юзер НЕ может удалить чужой отзыв (403 Forbidden)', async () => {
  const otherUser = await request(app).post('/api/auth/register').send({ email: 'other@test.com', password: '123' });
  const otherLogin = await request(app).post('/api/auth/login').send({ email: 'other@test.com', password: '123' });
  
  const res = await request(app).delete(`/api/reviews/${reviewId}`).set('Authorization', `Bearer ${otherLogin.body.accessToken}`);
  expect(res.statusCode).toBe(403);
});

test('8. Владелец может обновить свой отзыв', async () => {
  const res = await request(app).put(`/api/reviews/${reviewId}`).set('Authorization', `Bearer ${userToken}`).send({ text: 'Updated review!' });
  expect(res.statusCode).toBe(200);
  expect(res.body.text).toBe('Updated review!');
});