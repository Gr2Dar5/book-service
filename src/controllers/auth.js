const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma');

exports.register = async (req, res) => {
  try {
    const { email, password } = req.body;
    const candidate = await prisma.user.findUnique({ where: { email } });
    if (candidate) return res.status(400).json({ message: 'Email уже занят' });

    const hash = await bcrypt.hash(password, 8);
    const user = await prisma.user.create({ data: { email, password: hash } });
    res.status(201).json({ id: user.id, email: user.email, role: user.role });
  } catch (e) { res.status(500).json({ message: 'Ошибка сервера' }); }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Неверные данные' });
    }

    const accessToken = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '15m' });
    const refreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '30d' });

    await prisma.user.update({ where: { id: user.id }, data: { refreshToken } });
    res.json({ accessToken, refreshToken });
  } catch (e) { res.status(500).json({ message: 'Ошибка сервера' }); }
};

exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(401).json({ message: 'Нет refresh токена' });

    const tokenData = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await prisma.user.findFirst({ where: { id: tokenData.id, refreshToken } });
    if (!user) return res.status(403).json({ message: 'Невалидный refresh токен' });

    const accessToken = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '15m' });
    const newRefreshToken = jwt.sign({ id: user.id }, process.env.JWT_REFRESH_SECRET, { expiresIn: '30d' });

    await prisma.user.update({ where: { id: user.id }, data: { refreshToken: newRefreshToken } });
    res.json({ accessToken, refreshToken: newRefreshToken });
  } catch (e) { res.status(403).json({ message: 'Ошибка refresh токена' }); }
};