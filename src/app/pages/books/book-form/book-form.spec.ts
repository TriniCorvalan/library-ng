import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { BookService } from '../../../core/services/book.service';
import { BookForm } from './book-form';

describe('BookForm', () => {
  let booksApi: {
    getById: ReturnType<typeof vi.fn>;
    create: ReturnType<typeof vi.fn>;
    update: ReturnType<typeof vi.fn>;
  };

  async function setup(id: string | null): Promise<{
    fixture: ComponentFixture<BookForm>;
    router: Router;
  }> {
    booksApi = {
      getById: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [BookForm],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: BookService, useValue: booksApi },
        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: convertToParamMap(id === null ? {} : { id }),
            },
          },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(BookForm);
    fixture.detectChanges();
    return { fixture, router: TestBed.inject(Router) };
  }

  it('creates a new book', async () => {
    const { fixture, router } = await setup(null);
    booksApi.create.mockReturnValue(of({ id: 1 }));
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const component = fixture.componentInstance as unknown as {
      form: { setValue: (v: object) => void };
      submit: () => void;
    };

    component.form.setValue({
      title: 'Nuevo',
      author: 'Autora',
      genre: 'Ensayo',
      year: 2024,
    });
    component.submit();

    expect(booksApi.create).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith(['/libros'], {
      state: { flash: 'Libro creado.' },
    });
  });

  it('loads and updates an existing book', async () => {
    booksApi = {
      getById: vi.fn().mockReturnValue(
        of({
          id: 2,
          title: 'Viejo',
          author: 'Autor',
          genre: 'Novela',
          year: 2000,
        }),
      ),
      create: vi.fn(),
      update: vi.fn().mockReturnValue(of({ id: 2 })),
    };

    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [BookForm],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: BookService, useValue: booksApi },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: '2' }) } },
        },
      ],
    }).compileComponents();

    const fixture = TestBed.createComponent(BookForm);
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    const navigateSpy = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    const component = fixture.componentInstance as unknown as {
      form: { getRawValue: () => Record<string, unknown>; setValue: (v: object) => void };
      submit: () => void;
      loading: () => boolean;
    };

    expect(component.loading()).toBe(false);
    expect(component.form.getRawValue()['title']).toBe('Viejo');

    component.form.setValue({
      title: 'Actualizado',
      author: 'Autor',
      genre: 'Novela',
      year: 2001,
    });
    component.submit();

    expect(booksApi.update).toHaveBeenCalledWith(
      2,
      expect.objectContaining({ title: 'Actualizado', year: 2001 }),
    );
    expect(navigateSpy).toHaveBeenCalledWith(['/libros'], {
      state: { flash: 'Libro actualizado.' },
    });
  });

  it('shows an error when create fails', async () => {
    const { fixture } = await setup(null);
    booksApi.create.mockReturnValue(throwError(() => new Error('fail')));
    const component = fixture.componentInstance as unknown as {
      form: { setValue: (v: object) => void };
      submit: () => void;
      error: () => string | null;
      submitting: () => boolean;
    };

    component.form.setValue({
      title: 'Nuevo',
      author: 'Autora',
      genre: 'Ensayo',
      year: 2024,
    });
    component.submit();

    expect(component.submitting()).toBe(false);
    expect(component.error()).toBe('No se pudo guardar el libro.');
  });

  it('marks invalid create forms as touched', async () => {
    const { fixture } = await setup(null);
    const component = fixture.componentInstance as unknown as {
      submit: () => void;
      form: { controls: Record<string, { touched: boolean }> };
    };
    component.submit();
    expect(component.form.controls['title'].touched).toBe(true);
    expect(booksApi.create).not.toHaveBeenCalled();
  });
});
