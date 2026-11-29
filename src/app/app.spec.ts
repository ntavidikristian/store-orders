import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('loads the catalog and renders orderable products', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();

    const request = httpTesting.expectOne('products.json');
    request.flush([
      {
        id: 'espresso',
        name: 'Καφές espresso',
        orderTypes: ['package', 'unit'],
      },
    ]);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    expect(element.querySelector('h1')?.textContent).toContain('Η παραγγελία σας');
    expect(element.textContent).toContain('Καφές espresso');
    expect(
      Array.from(element.querySelectorAll<HTMLInputElement>('input[type="number"]')).map(
        (input) => input.value,
      ),
    ).toEqual(['', '']);
    expect(element.querySelector('button.review-button')?.hasAttribute('disabled')).toBe(true);
  });

  it('enables order review after a positive quantity is entered', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    httpTesting.expectOne('products.json').flush([
      {
        id: 'espresso',
        name: 'Καφές espresso',
        orderTypes: ['package', 'unit'],
      },
    ]);
    fixture.detectChanges();

    const quantityInput = fixture.nativeElement.querySelector(
      'input[aria-label="Καφές espresso - ποσότητα σε κιβώτια"]',
    ) as HTMLInputElement;
    quantityInput.value = '2';
    quantityInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    const reviewButton = fixture.nativeElement.querySelector(
      'button.review-button',
    ) as HTMLButtonElement;
    expect(reviewButton.disabled).toBe(false);
    expect(fixture.nativeElement.textContent).toContain('1 προϊόν στην παραγγελία');
    expect(
      fixture.nativeElement.querySelector('mat-card.product-card')?.classList.contains('has-order'),
    ).toBe(true);
  });

  it('clears all selected quantities', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    httpTesting.expectOne('products.json').flush([
      {
        id: 'espresso',
        name: 'Καφές espresso',
        orderTypes: ['package', 'unit'],
      },
    ]);
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const packageInput = element.querySelector<HTMLInputElement>(
      'input[aria-label="Καφές espresso - ποσότητα σε κιβώτια"]',
    )!;
    const unitInput = element.querySelector<HTMLInputElement>(
      'input[aria-label="Καφές espresso - ποσότητα σε τεμάχια"]',
    )!;
    packageInput.value = '2';
    packageInput.dispatchEvent(new Event('input', { bubbles: true }));
    unitInput.value = '3';
    unitInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();

    element.querySelector<HTMLButtonElement>('.clear-button')!.click();
    fixture.detectChanges();

    expect(packageInput.value).toBe('');
    expect(unitInput.value).toBe('');
    expect(element.textContent).toContain('Δεν έχετε επιλέξει προϊόντα');
    expect(element.querySelector<HTMLButtonElement>('.review-button')?.disabled).toBe(true);
    expect(element.querySelector('.clear-button')).toBeNull();
  });
});
