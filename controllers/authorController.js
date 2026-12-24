var Author = require("../models/author");
var Book = require("../models/book");
const createError = require('http-errors');
const { body, validationResult } = require('express-validator');

exports.all_authors = async function(req, res) {
    const authors = await Author.find().sort([['family_name', 'ascending']]);
    res.render('all_authors', { title: 'All Authors', all_authors: authors });
};

exports.author_detail = async function(req, res) {
    const [author, author_books] = await Promise.all([
        Author.findById(req.params.id),
        Book.find({ author: req.params.id }, 'title summary'),
    ]);
    if (!author) throw createError(404, 'Author Not Found.');
    res.render('author_detail', { title: 'Author Details', data: { author, author_books } });
};

exports.author_create_get = function(req, res) {
    res.render('author_form', { title: 'Create Author' });
};

exports.author_create_post = [
    body('first_name').trim().isLength({ min: 1 }).escape().withMessage('First Name Must Be Specified.')
        .isAlphanumeric().withMessage('First Name Has Non-alphanumeric Characters.'),
    body('family_name').trim().isLength({ min: 1 }).escape().withMessage('Family Name Must Be Specified.')
        .isAlphanumeric().withMessage('Family Name Has Non-alphanumeric Characters.'),
    body('date_of_birth', 'Invalid Date of Birth').optional({ values: 'falsy' }).isISO8601().toDate(),
    body('date_of_death', 'Invalid Date of Death').optional({ values: 'falsy' }).isISO8601().toDate(),

    async (req, res) => {
        const errors = validationResult(req);
        if (!errors.isEmpty()) {
            return res.render('author_form', { title: 'Create Author', author: req.body, errors: errors.array() });
        }

        const { first_name, family_name, date_of_birth, date_of_death } = req.body;
        const author = new Author({ first_name, family_name, date_of_birth, date_of_death });
        await author.save();
        res.redirect(author.url);
    }
];

async function authorForDelete(id) {
    const [author, author_books] = await Promise.all([
        Author.findById(id),
        Book.find({ author: id }),
    ]);
    return { title: 'Delete Author', author, author_books };
}

exports.author_delete_post = async function(req, res) {
    const data = await authorForDelete(req.body.authorid);
    if (data.author_books.length > 0) return res.render('author_delete', data);
    await Author.findByIdAndDelete(req.body.authorid);
    res.redirect('/catalog/authors');
};

exports.author_delete_get = async function(req, res) {
    const data = await authorForDelete(req.params.id);
    if (!data.author) return res.redirect('/catalog/authors');
    res.render('author_delete', data);
};
