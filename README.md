# Library Express (Node.js) Site

A library catalog web app built with Express, Mongoose, and Pug. It manages books, authors, genres, and individual book copies stored in MongoDB.

## Features

- Catalog home (`/catalog`) with counts of books, copies, available copies, authors, and genres.
- List and detail pages for books, authors, genres, and book instances (copies).
- Create and delete forms for all four record types; books can also be updated.
- Form validation with `express-validator`.
- Book copies track imprint, status (`Available`, `Maintenance`, `Loaned`, `Reserved`), and due date (formatted with Luxon).

## Tech stack

- Node.js (`engines.node` is 14.17.0) and Express 4
- MongoDB with Mongoose
- Pug templates with Bootstrap 4.5.2
- `helmet`, `compression`, `morgan`, `async`
- `nodemon` for development

## Run locally

Requires Node.js and a MongoDB connection string.

```bash
npm install
export MONGODB_URI="<your MongoDB connection string>"
npm start              # node ./bin/www
# or with auto-reload and debug logging:
npm run serverstart    # DEBUG=library:* nodemon ./bin/www
```

The app listens on `PORT` (default `3000`); `/` redirects to http://localhost:3000/catalog.

## Project structure

```
app.js                          Express app setup and MongoDB connection
bin/www                         HTTP server entry point
routes/catalog.js               /catalog routes for books, authors, genres, copies
controllers/                    Route handlers for each model
models/                         Mongoose schemas: Author, Book, BookInstance, Genre
views/                          Pug templates
public/javascripts/populatedb.js  Script that seeds sample data (takes a MongoDB URL argument)
```

The site was originally deployed on Heroku's free tier, which has been discontinued, so there is no live demo.
