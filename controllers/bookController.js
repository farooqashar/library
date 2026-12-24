var Book = require('../models/book');
var Author = require("../models/author");
var Genre = require("../models/genre");
var BookInstance = require("../models/bookinstance");
const createError = require('http-errors');
const { body, validationResult } = require('express-validator');

exports.index = async function(req, res) {
    const title = 'Library Home';
    try {
        const [book_count, book_instance_count, book_instance_available_count, author_count, genre_count] = await Promise.all([
            Book.countDocuments({}),
            BookInstance.countDocuments({}),
            BookInstance.countDocuments({ status: 'Available' }),
            Author.countDocuments({}),
            Genre.countDocuments({}),
        ]);
        res.render('index', { title, data: { book_count, book_instance_count, book_instance_available_count, author_count, genre_count } });
    } catch (error) {
        res.render('index', { title, error });
    }
};

exports.book_list = async function(req, res) {
    const books = await Book.find({}, 'title author').populate('author');
    res.render('book_list', { title: 'All Books', book_list: books });
};

exports.book_detail = async function(req, res) {
    const [book, book_instance] = await Promise.all([
        Book.findById(req.params.id).populate('author').populate('genre'),
        BookInstance.find({ book: req.params.id }),
    ]);
    if (!book) throw createError(404, 'Book Not Found.');
    res.render('book_detail', { title: 'Book Details', data: { book, book_instance } });
};

async function bookFormData(book) {
    const [authors, genres] = await Promise.all([Author.find(), Genre.find()]);
    if (book) {
        for (const genre of genres) {
            genre.checked = book.genre.some(selected => genre._id.equals(selected._id));
        }
    }
    return { authors, genres, book };
}

exports.book_create_get = async function(req, res) {
    res.render('book_form', { title: 'Create Book', ...await bookFormData() });
};

const bookValidation = [
    (req, res, next) => {
        if (!Array.isArray(req.body.genre)) {
            req.body.genre = req.body.genre === undefined ? [] : [req.body.genre];
        }
        next();
    },

    body('title', 'Title Must Not Be Empty.').trim().isLength({ min: 1 }).escape(),
    body('author', 'Author Must Not Be Empty.').trim().isLength({ min: 1 }).escape(),
    body('summary', 'Summary Must Not Be Empty.').trim().isLength({ min: 1 }).escape(),
    body('isbn', 'ISBN Must Not Be Empty').trim().isLength({ min: 1 }).escape(),
    body('genre.*').escape(),
];

exports.book_create_post = [
    ...bookValidation,
    async (req, res) => {
        const errors = validationResult(req);
        const { title, author, summary, isbn, genre } = req.body;
        const book = new Book({ title, author, summary, isbn, genre });
        if (!errors.isEmpty()) {
            return res.render('book_form', { title: 'Create Book', ...await bookFormData(book), errors: errors.array() });
        }
        await book.save();
        res.redirect(book.url);
    },
];

async function bookForDelete(id) {
    const [book, book_instances] = await Promise.all([
        Book.findById(id),
        BookInstance.find({ book: id }),
    ]);
    return { title: 'Delete Book', book, book_instances };
}

exports.book_delete_get = async function(req, res) {
    const data = await bookForDelete(req.params.id);
    if (!data.book) return res.redirect('/catalog/books');
    res.render('book_delete', data);
};

exports.book_delete_post = async function(req, res) {
    const data = await bookForDelete(req.body.bookid);
    if (data.book_instances.length > 0) return res.render('book_delete', data);
    await Book.findByIdAndDelete(req.body.bookid);
    res.redirect('/catalog/books');
};

exports.book_update_get = async function(req, res) {
    const book = await Book.findById(req.params.id).populate('author').populate('genre');
    if (!book) throw createError(404, 'Book Not Found');
    res.render('book_form', { title: 'Update Book', ...await bookFormData(book) });
};

exports.book_update_post = [
    ...bookValidation,
    async (req, res) => {
        const errors = validationResult(req);
        const { title, author, summary, isbn, genre } = req.body;
        const fields = { title, author, summary, isbn, genre };
        if (!errors.isEmpty()) {
            const book = new Book(fields);
            return res.render('book_form', { title: 'Update Book', ...await bookFormData(book), errors: errors.array() });
        }

        const book = await Book.findByIdAndUpdate(req.params.id, fields);
        if (!book) throw createError(404, 'Book Not Found');
        res.redirect(book.url);
    },
];
