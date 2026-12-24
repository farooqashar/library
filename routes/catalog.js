var express = require('express');
var router = express.Router();

var book_controller = require("../controllers/bookController");
var author_controller = require("../controllers/authorController");
var genre_controller = require("../controllers/genreController");
var book_instance_controller = require("../controllers/bookinstanceController");

function handleErrors(handler) {
  const middleware = [].concat(handler);
  const action = middleware.pop();
  return [...middleware, (req, res, next) => Promise.resolve(action(req, res, next)).catch(next)];
}

const get = (path, handler) => router.get(path, handleErrors(handler));
const post = (path, handler) => router.post(path, handleErrors(handler));

// Book
get('/', book_controller.index);
get('/book/create', book_controller.book_create_get);
post('/book/create', book_controller.book_create_post);
get('/book/:id/delete', book_controller.book_delete_get);
post('/book/:id/delete', book_controller.book_delete_post);
get('/book/:id/update', book_controller.book_update_get);
post('/book/:id/update', book_controller.book_update_post);
get('/book/:id', book_controller.book_detail);
get('/books', book_controller.book_list);

// Author

get('/author/create', author_controller.author_create_get);
post('/author/create', author_controller.author_create_post);
get('/author/:id/delete', author_controller.author_delete_get);
post('/author/:id/delete', author_controller.author_delete_post);
get('/author/:id', author_controller.author_detail);
get('/authors', author_controller.all_authors);

// Genre 

get('/genre/create', genre_controller.genre_create_get);
post('/genre/create', genre_controller.genre_create_post);
get('/genre/:id/delete', genre_controller.genre_delete_get);
post('/genre/:id/delete', genre_controller.genre_delete_post);
get('/genre/:id', genre_controller.genre_detail);
get('/genres', genre_controller.all_genres);

// Book Instance

get('/bookinstance/create', book_instance_controller.bookinstance_create_get);
post('/bookinstance/create', book_instance_controller.bookinstance_create_post);
get('/bookinstance/:id/delete', book_instance_controller.bookinstance_delete_get);
post('/bookinstance/:id/delete', book_instance_controller.bookinstance_delete_post);
get('/bookinstance/:id', book_instance_controller.bookinstance_detail);
get('/bookinstances', book_instance_controller.bookinstance_list);

module.exports = router;
