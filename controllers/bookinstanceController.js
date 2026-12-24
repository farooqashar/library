var BookInstance = require('../models/bookinstance');
var Book = require('../models/book');
const createError = require('http-errors');
const { body, validationResult } = require('express-validator');

exports.bookinstance_list = async function(req, res) {
    const instances = await BookInstance.find().populate('book');
    res.render('all_instances', { title: 'All Book Instances', all_instances: instances });
};

exports.bookinstance_detail = async function(req, res) {
    const instance = await BookInstance.findById(req.params.id).populate('book');
    if (!instance) throw createError(404, 'Book Copy Not found');
    res.render('bookinstance_detail', { title: 'Copy: ' + instance.book.title, data: instance });
};

exports.bookinstance_create_get = async function(req, res) {
    const books = await Book.find({}, 'title');
    res.render('bookinstance_form', { title: 'Create BookInstance', book_list: books });
};

exports.bookinstance_create_post = [
    body('book', 'Book Must Be Specified').trim().isLength({ min: 1 }).escape(),
    body('imprint', 'Imprint Must Be Specified').trim().isLength({ min: 1 }).escape(),
    body('status').escape(),
    body('due_back', 'Invalid Date').optional({ values: 'falsy' }).isISO8601().toDate(),

    async (req, res) => {
        const errors = validationResult(req);
        const { book, imprint, status, due_back } = req.body;
        const bookinstance = new BookInstance({ book, imprint, status, due_back });
        if (!errors.isEmpty()) {
            const books = await Book.find({}, 'title');
            return res.render('bookinstance_form', { title: 'Create BookInstance', book_list: books, bookinstance, errors: errors.array() });
        }

        await bookinstance.save();
        res.redirect(bookinstance.url);
    }
];

exports.bookinstance_delete_get = async function(req, res) {
    const instance = await BookInstance.findById(req.params.id).populate('book');
    if (!instance) return res.redirect('/catalog/bookinstances');
    res.render('bookinstance_delete', { title: 'Delete BookInstance', data: instance });
};

exports.bookinstance_delete_post = async function(req, res) {
    await BookInstance.findByIdAndDelete(req.body.bkid);
    res.redirect('/catalog/bookinstances');
};