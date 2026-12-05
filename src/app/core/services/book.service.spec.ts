import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { BOOKS_API_URL } from '../constants/api.constants';
import { Book, BookPayload } from '../models/book.model';
import { BookService } from './book.service';

describe('BookService', () => {
  let service: BookService;
  let http: HttpTestingController;

  const book: Book = {
    id: 1,
    title: 'Cien años de soledad',
    author: 'Gabriel García Márquez',
    genre: 'Realismo mágico',
    year: 1967,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(BookService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('gets all books', () => {
    let response: Book[] | undefined;
    service.getAll().subscribe((value) => (response = value));

    const req = http.expectOne(BOOKS_API_URL);
    expect(req.request.method).toBe('GET');
    req.flush([book]);
    expect(response).toEqual([book]);
  });

  it('gets a book by id', () => {
    let response: Book | undefined;
    service.getById(1).subscribe((value) => (response = value));

    const req = http.expectOne(`${BOOKS_API_URL}/1`);
    expect(req.request.method).toBe('GET');
    req.flush(book);
    expect(response).toEqual(book);
  });

  it('creates a book', () => {
    const payload: BookPayload = {
      title: book.title,
      author: book.author,
      genre: book.genre,
      year: book.year,
    };
    let response: Book | undefined;
    service.create(payload).subscribe((value) => (response = value));

    const req = http.expectOne(BOOKS_API_URL);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(payload);
    req.flush(book);
    expect(response).toEqual(book);
  });

  it('updates a book', () => {
    const payload: BookPayload = {
      title: 'Otro título',
      author: book.author,
      genre: book.genre,
      year: 1970,
    };
    let response: Book | undefined;
    service.update(1, payload).subscribe((value) => (response = value));

    const req = http.expectOne(`${BOOKS_API_URL}/1`);
    expect(req.request.method).toBe('PUT');
    expect(req.request.body).toEqual(payload);
    req.flush({ ...book, ...payload });
    expect(response).toEqual({ ...book, ...payload });
  });

  it('deletes a book', () => {
    let completed = false;
    service.delete(1).subscribe(() => (completed = true));

    const req = http.expectOne(`${BOOKS_API_URL}/1`);
    expect(req.request.method).toBe('DELETE');
    req.flush(null);
    expect(completed).toBe(true);
  });
});
