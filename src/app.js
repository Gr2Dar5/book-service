const express = require('express');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const routes = require('./routes');

const app = express();
app.use(express.json());

const swaggerOptions = {
  definition: {
    openapi: '3.0.0',
    info: { title: 'Book Service API', version: '1.0.0', description: 'Сервис учета книг' },
    components: {
      securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
      schemas: {
        User: { type: 'object', properties: { id: {type:'integer'}, email: {type:'string'}, role: {type:'string', enum:['USER','ADMIN']} } },
        Book: { type: 'object', properties: { id: {type:'integer'}, title: {type:'string'}, author: {type:'string'}, genre: {type:'string'}, year: {type:'integer'} } },
        Review: { type: 'object', properties: { id: {type:'integer'}, text: {type:'string'}, rating: {type:'integer'}, userId: {type:'integer'}, bookId: {type:'integer'} } }
      }
    },
    security: [{ bearerAuth: [] }]
  },
  apis: ['./src/routes/*.js'],
};
const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.use('/api', routes);

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Что-то пошло не так!' });
});

module.exports = app;