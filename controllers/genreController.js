var Genre = require('../models/genre');
var Book = require('../models/book');
const createError = require('http-errors');
const { body, validationResult } = require('express-validator');

exports.all_genres = async function(req, res) {
    const genres = await Genre.find().sort([['name', 'ascending']]);
    res.render('all_genres', { title: 'All Genres', all_genres: genres });
};

exports.genre_detail = async function(req, res) {
    const [genre, genre_books] = await Promise.all([
        Genre.findById(req.params.id),
        Book.find({ genre: req.params.id }),
    ]);
    if (!genre) throw createError(404, 'Genre Not Found.');
    res.render('genre_detail', { title: 'Genre Details', data: { genre, genre_books } });
};

exports.genre_create_get = function(req, res) {
    res.render('genre_form', { title: 'Create Genre' });
};

exports.genre_create_post = [
    body('name', 'Genre Name Required').trim().isLength({ min: 1 }).escape(),

    async (req, res) => {
        const errors = validationResult(req);
        const genre = new Genre({ name: req.body.name });
        if (!errors.isEmpty()) {
            return res.render('genre_form', { title: 'Create Genre', genre, errors: errors.array() });
        }

        const existingGenre = await Genre.findOne({ name: req.body.name });
        if (existingGenre) return res.redirect(existingGenre.url);
        await genre.save();
        res.redirect(genre.url);
    }
];

async function genreForDelete(id) {
    const [genre, genre_books] = await Promise.all([
        Genre.findById(id),
        Book.find({ genre: id }),
    ]);
    return { title: 'Delete Genre', genre, genre_books };
}

exports.genre_delete_get = async function(req, res) {
    const data = await genreForDelete(req.params.id);
    if (!data.genre) return res.redirect('/catalog/genres');
    res.render('genre_delete', data);
};

exports.genre_delete_post = async function(req, res) {
    const data = await genreForDelete(req.body.genreid);
    if (data.genre_books.length > 0) return res.render('genre_delete', data);
    await Genre.findByIdAndDelete(req.body.genreid);
    res.redirect('/catalog/genres');
};
