const prisma = require('../prisma');

exports.getReviews = async (req, res) => {
  try {
    const { bookId } = req.query;
    const where = bookId ? { bookId: Number(bookId) } : {};
    const reviews = await prisma.review.findMany({ where, include: { user: { select: { email: true } } } });
    res.json(reviews);
  } catch (e) { res.status(500).json({ message: 'Ошибка' }); }
};

exports.createReview = async (req, res) => {
  try {
    const { text, rating, bookId } = req.body;
    const review = await prisma.review.create({
      data: { text, rating: Number(rating), bookId: Number(bookId), userId: req.user.id }
    });
    res.status(201).json(review);
  } catch (e) { res.status(500).json({ message: 'Ошибка' }); }
};

exports.updateReview = async (req, res) => {
  try {
    const review = await prisma.review.findUnique({ where: { id: Number(req.params.id) } });
    if (!review) return res.status(404).json({ message: 'Не найдено' });
    
    if (review.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Вы не владелец отзыва' });
    }
    
    const updated = await prisma.review.update({ where: { id: Number(req.params.id) }, data: req.body });
    res.json(updated);
  } catch (e) { res.status(500).json({ message: 'Ошибка' }); }
};

exports.deleteReview = async (req, res) => {
  try {
    const review = await prisma.review.findUnique({ where: { id: Number(req.params.id) } });
    if (!review) return res.status(404).json({ message: 'Не найдено' });
    if (review.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Вы не владелец отзыва' });
    }
    await prisma.review.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (e) { res.status(500).json({ message: 'Ошибка' }); }
};