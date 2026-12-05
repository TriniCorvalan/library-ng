import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { Book } from '../../core/models/book.model';
import { AuthService } from '../../core/services/auth.service';
import { BookService } from '../../core/services/book.service';
import { Books } from './books';

describe('Books', () => {
  let fixture: ComponentFixture<Books>;
  let booksApi: { getAll: ReturnType<typeof vi.fn>; delete: ReturnType<typeof vi.fn> };

  const book: Book = {
    id: 1,
    title: 'Cien años de soledad',
    author: 'Gabriel García Márquez',
    genre: 'Realismo mágico',
    year: 1967,
  };

  beforeEach(async () => {
    booksApi = {
      getAll: vi.fn().mockReturnValue(of([book])),
      delete: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [Books],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: BookService, useValue: booksApi },
        {
          provide: AuthService,
          useValue: {
            isAuthenticated: () => true,
            currentUser: () => ({ nombre: 'Admin' }),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(Books);
    fixture.detectChanges();
  });

  it('loads books on init', () => {
    const component = fixture.componentInstance as unknown as {
      books: () => Book[];
      loading: () => boolean;
    };
    expect(booksApi.getAll).toHaveBeenCalled();
    expect(component.books()).toEqual([book]);
    expect(component.loading()).toBe(false);
  });

  it('sets an error when the catalogue fails', async () => {
    booksApi.getAll.mockReturnValue(throwError(() => new Error('down')));
    fixture = TestBed.createComponent(Books);
    fixture.detectChanges();

    const component = fixture.componentInstance as unknown as {
      error: () => string | null;
      loading: () => boolean;
    };
    expect(component.loading()).toBe(false);
    expect(component.error()).toContain('No se pudo cargar el catálogo');
  });

  it('deletes a book after confirmation', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(true);
    booksApi.delete.mockReturnValue(of(void 0));
    booksApi.getAll.mockReturnValue(of([]));

    const component = fixture.componentInstance as unknown as {
      remove: (b: Book) => void;
      notice: () => string | null;
    };
    component.remove(book);

    expect(booksApi.delete).toHaveBeenCalledWith(1);
    expect(component.notice()).toBe('Libro eliminado.');
  });

  it('does not delete when confirmation is cancelled', () => {
    vi.spyOn(window, 'confirm').mockReturnValue(false);
    const component = fixture.componentInstance as unknown as { remove: (b: Book) => void };
    component.remove(book);
    expect(booksApi.delete).not.toHaveBeenCalled();
  });
});
