#! /usr/bin/env node

const mongoose = require('mongoose');
const Book = require('../../models/book');
const Author = require('../../models/author');
const Genre = require('../../models/genre');
const BookInstance = require('../../models/bookinstance');

async function seed(mongoDB) {
  if (!mongoDB) throw new Error('Pass a MongoDB URL as the first argument.');

  try {
    await mongoose.connect(mongoDB);

    const authors = await Author.create([
      ['Patrick', 'Rothfuss', '1973-06-06', undefined],
      ['Ben', 'Bova', '1932-11-8', undefined],
      ['Isaac', 'Asimov', '1920-01-02', '1992-04-06'],
      ['Bob', 'Billings', undefined, undefined],
      ['Jim', 'Jones', '1971-12-16', undefined],
    ].map(([first_name, family_name, date_of_birth, date_of_death]) =>
      ({ first_name, family_name, date_of_birth, date_of_death })));

    const genres = await Genre.create([
      'Fantasy',
      'Science Fiction',
      'French Poetry',
    ].map(name => ({ name })));

    const books = await Book.create([
      ['The Name of the Wind (The Kingkiller Chronicle, #1)', 'I have stolen princesses back from sleeping barrow kings. I burned down the town of Trebon. I have spent the night with Felurian and left with both my sanity and my life. I was expelled from the University at a younger age than most people are allowed in. I tread paths by moonlight that others fear to speak of during day. I have talked to Gods, loved women, and written songs that make the minstrels weep.', '9781473211896', authors[0], [genres[0]]],
      ["The Wise Man's Fear (The Kingkiller Chronicle, #2)", 'Picking up the tale of Kvothe Kingkiller once again, we follow him into exile, into political intrigue, courtship, adventure, love and magic... and further along the path that has turned Kvothe, the mightiest magician of his age, a legend in his own time, into Kote, the unassuming pub landlord.', '9788401352836', authors[0], [genres[0]]],
      ["The Slow Regard of Silent Things (Kingkiller Chronicle)", 'Deep below the University, there is a dark place. Few people know of it: a broken web of ancient passageways and abandoned rooms. A young woman lives there, tucked among the sprawling tunnels of the Underthing, snug in the heart of this forgotten place.', '9780756411336', authors[0], [genres[0]]],
      ["Apes and Angels", "Humankind headed out to the stars not for conquest, nor exploration, nor even for curiosity. Humans went to the stars in a desperate crusade to save intelligent life wherever they found it. A wave of death is spreading through the Milky Way galaxy, an expanding sphere of lethal gamma ...", '9780765379528', authors[1], [genres[1]]],
      ["Death Wave","In Ben Bova's previous novel New Earth, Jordan Kell led the first human mission beyond the solar system. They discovered the ruins of an ancient alien civilization. But one alien AI survived, and it revealed to Jordan Kell that an explosion in the black hole at the heart of the Milky Way galaxy has created a wave of deadly radiation, expanding out from the core toward Earth. Unless the human race acts to save itself, all life on Earth will be wiped out...", '9780765379504', authors[1], [genres[1]]],
      ['Test Book 1', 'Summary of test book 1', 'ISBN111111', authors[4], [genres[0],genres[1]]],
      ['Test Book 2', 'Summary of test book 2', 'ISBN222222', authors[4], []],
    ].map(([title, summary, isbn, author, genre]) => ({ title, summary, isbn, author, genre })));

    const instances = await BookInstance.create([
      [books[0], 'London Gollancz, 2014.', 'Available'],
      [books[1], ' Gollancz, 2011.', 'Loaned'],
      [books[2], ' Gollancz, 2015.', undefined],
      [books[3], 'New York Tom Doherty Associates, 2016.', 'Available'],
      [books[3], 'New York Tom Doherty Associates, 2016.', 'Available'],
      [books[3], 'New York Tom Doherty Associates, 2016.', 'Available'],
      [books[4], 'New York, NY Tom Doherty Associates, LLC, 2015.', 'Available'],
      [books[4], 'New York, NY Tom Doherty Associates, LLC, 2015.', 'Maintenance'],
      [books[4], 'New York, NY Tom Doherty Associates, LLC, 2015.', 'Loaned'],
      [books[0], 'Imprint XXX2', undefined],
      [books[1], 'Imprint XXX3', undefined],
    ].map(([book, imprint, status]) => ({ book, imprint, status })));

    console.log(`Seeded ${authors.length} authors, ${genres.length} genres, ${books.length} books, and ${instances.length} book copies.`);
  } finally {
    await mongoose.disconnect();
  }
}

seed(process.argv[2]).catch(error => {
  console.error(error);
  process.exitCode = 1;
});
