import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  let httpTesting: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideNativeDateAdapter(),
        { provide: MAT_DATE_LOCALE, useValue: 'el-GR' },
      ],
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
    const storeNameInput = element.querySelector<HTMLInputElement>('input[name="storeName"]');
    const deliveryDateInput = element.querySelector<HTMLInputElement>('input[name="deliveryDate"]');
    expect(storeNameInput?.required).toBe(true);
    expect(storeNameInput?.autocomplete).toBe('organization');
    expect(deliveryDateInput?.required).toBe(true);
    expect(deliveryDateInput?.value).toBeTruthy();
    expect(
      Array.from(element.querySelectorAll<HTMLInputElement>('input[type="number"]')).map(
        (input) => input.value,
      ),
    ).toEqual(['', '']);
    expect(element.querySelector('button.review-button')?.hasAttribute('disabled')).toBe(true);
  });

  it('explains which required order details are missing when review is requested', () => {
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

    const element = fixture.nativeElement as HTMLElement;
    const reviewButton = fixture.nativeElement.querySelector(
      'button.review-button',
    ) as HTMLButtonElement;
    expect(reviewButton.disabled).toBe(false);
    expect(element.textContent).toContain(
      'Λείπουν στοιχεία για την προεπισκόπηση: όνομα καταστήματος.',
    );
    reviewButton.click();
    fixture.detectChanges();
    expect(fixture.componentInstance['reviewAttempted']()).toBe(true);
    expect(fixture.componentInstance['showStoreNameError']()).toBe(true);
    expect(element.textContent).toContain(
      'Συμπληρώστε το όνομα του καταστήματος για να συνεχίσετε.',
    );
    expect(document.activeElement).toBe(element.querySelector('input[name="storeName"]'));

    const storeNameInput = element.querySelector<HTMLInputElement>('input[name="storeName"]')!;
    storeNameInput.value = 'Langano Περιστέρι';
    storeNameInput.dispatchEvent(new Event('input', { bubbles: true }));
    fixture.detectChanges();
    expect(element.textContent).not.toContain(
      'Συμπληρώστε το όνομα του καταστήματος για να συνεχίσετε.',
    );

    const deliveryDateInput = element.querySelector<HTMLInputElement>(
      'input[name="deliveryDate"]',
    )!;
    deliveryDateInput.value = '';
    deliveryDateInput.dispatchEvent(new Event('input', { bubbles: true }));
    deliveryDateInput.dispatchEvent(new Event('change', { bubbles: true }));
    fixture.detectChanges();
    expect(reviewButton.disabled).toBe(false);
    expect(element.textContent).toContain(
      'Λείπουν στοιχεία για την προεπισκόπηση: ημερομηνία παράδοσης.',
    );
    reviewButton.click();
    fixture.detectChanges();
    expect(element.textContent).toContain('Επιλέξτε ημερομηνία παράδοσης για να συνεχίσετε.');
    expect(document.activeElement).toBe(deliveryDateInput);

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
    const storeNameInput = element.querySelector<HTMLInputElement>('input[name="storeName"]')!;
    storeNameInput.value = 'Langano Περιστέρι';
    storeNameInput.dispatchEvent(new Event('input', { bubbles: true }));
    const deliveryDateInput = element.querySelector<HTMLInputElement>(
      'input[name="deliveryDate"]',
    )!;
    const selectedDeliveryDate = deliveryDateInput.value;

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
    expect(storeNameInput.value).toBe('Langano Περιστέρι');
    expect(deliveryDateInput.value).toBe(selectedDeliveryDate);
    expect(element.textContent).toContain('Δεν έχετε επιλέξει προϊόντα');
    expect(element.querySelector<HTMLButtonElement>('.review-button')?.disabled).toBe(true);
    expect(element.querySelector('.clear-button')).toBeNull();
  });
});
