const express = require('express');
const router = express.Router();
const authCtrl = require('../controllers/auth');
const bookCtrl = require('../controllers/book');
const reviewCtrl = require('../controllers/review');
const { authenticate, adminOnly } = require('../middlewares/auth');

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Регистрация пользователя
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email: { type: string }
 *               password: { type: string }
 *     responses:
 *       201: { description: Пользователь создан }
 */
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);
router.post('/auth/refresh', authCtrl.refresh);

/**
 * @swagger
 * /api/books:
 *   get:
 *     summary: Получить список книг (с пагинацией и фильтрацией)
 *     tags: [Books]
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer }
 *       - in: query
 *         name: limit
 *         schema: { type: integer }
 *       - in: query
 *         name: genre
 *         schema: { type: string }
 *     responses:
 *       200: { description: Список книг }
 */
router.get('/books', bookCtrl.getBooks);
router.post('/books', authenticate, adminOnly, bookCtrl.createBook);
router.put('/books/:id', authenticate, adminOnly, bookCtrl.updateBook);
router.delete('/books/:id', authenticate, adminOnly, bookCtrl.deleteBook);

/**
 * @swagger
 * /api/reviews:
 *   get:
 *     summary: Получить отзывы
 *     tags: [Reviews]
 *     parameters:
 *       - in: query
 *         name: bookId
 *         schema: { type: integer }
 *     responses:
 *       200: { description: Список отзывов }
 */
router.get('/reviews', reviewCtrl.getReviews);
router.post('/reviews', authenticate, reviewCtrl.createReview);
router.put('/reviews/:id', authenticate, reviewCtrl.updateReview);
router.delete('/reviews/:id', authenticate, reviewCtrl.deleteReview);

module.exports = router;