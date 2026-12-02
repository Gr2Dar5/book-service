const prisma = require('../prisma');

exports.getBooks = async (req, res) => {
  try {
    const { page = 1, limit = 10, genre, author, search } = req.query;
    const skip = (page - 1) * limit;
    const where = {};
    if (genre) where.genre = { contains: genre, mode: 'insensitive' };
    if (author) where.author = { contains: author, mode: 'insensitive' };
    if (search) where.title = { contains: search, mode: 'insensitive' };

    const [books, total] = await Promise.all([
      prisma.book.findMany({ where, skip, take: Number(limit), orderBy: { createdAt: 'desc' } }),
      prisma.book.count({ where })
    ]);
    res.json({ data: books, total, page: Number(page), pages: Math.ceil(total / limit) });
  } catch (e) { res.status(500).json({ message: 'Ошибка' }); }
};

exports.createBook = async (req, res) => {
  try {
    const { title, author, genre, year } = req.body;
    const book = await prisma.book.create({ data: { title, author, genre, year: Number(year) } });
    res.status(201).json(book);
  } catch (e) { res.status(500).json({ message: 'Ошибка' }); }
};

exports.updateBook = async (req, res) => {
  try {
    const book = await prisma.book.update({ where: { id: Number(req.params.id) }, data: req.body });
    res.json(book);
  } catch (e) { res.status(500).json({ message: 'Ошибка' }); }
};

exports.deleteBook = async (req, res) => {
  try {
    await prisma.book.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (e) { res.status(500).json({ message: 'Ошибка' }); }
};