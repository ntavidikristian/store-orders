import { TestBed } from '@angular/core/testing';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { OrderReviewData } from '../../models/product.model';
import { OrderPdfService } from '../../services/order-pdf.service';
import { OrderReviewDialogComponent } from './order-review-dialog.component';

describe('OrderReviewDialogComponent', () => {
  const order: OrderReviewData = {
    items: [],
    storeName: 'Langano Περιστέρι',
    deliveryDate: '2026-11-30',
  };
  const createObjectURLDescriptor = Object.getOwnPropertyDescriptor(URL, 'createObjectURL');
  const originalCanShareDescriptor = Object.getOwnPropertyDescriptor(navigator, 'canShare');
  const originalShareDescriptor = Object.getOwnPropertyDescriptor(navigator, 'share');
  let createOrderPdf: ReturnType<typeof vi.fn>;
  let share: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    createOrderPdf = vi.fn().mockResolvedValue(new Blob(['pdf'], { type: 'application/pdf' }));
    share = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: vi.fn().mockReturnValue('blob:order-pdf'),
    });
    Object.defineProperty(navigator, 'canShare', {
      configurable: true,
      value: vi.fn().mockReturnValue(false),
    });
    Object.defineProperty(navigator, 'share', { configurable: true, value: share });

    await TestBed.configureTestingModule({
      imports: [OrderReviewDialogComponent],
      providers: [
        { provide: MAT_DIALOG_DATA, useValue: order },
        { provide: MatDialogRef, useValue: { close: vi.fn() } },
        { provide: OrderPdfService, useValue: { createOrderPdf } },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    restoreProperty(URL, 'createObjectURL', createObjectURLDescriptor);
    restoreProperty(navigator, 'canShare', originalCanShareDescriptor);
    restoreProperty(navigator, 'share', originalShareDescriptor);
    TestBed.resetTestingModule();
  });

  it('does not show the email share action when file sharing is unsupported', async () => {
    const fixture = TestBed.createComponent(OrderReviewDialogComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('Αποστολή με email');
  });

  it('shares the generated PDF when file sharing is supported', async () => {
    vi.spyOn(navigator, 'canShare').mockReturnValue(true);
    const fixture = TestBed.createComponent(OrderReviewDialogComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();

    const element = fixture.nativeElement as HTMLElement;
    const shareButton = element.querySelector<HTMLButtonElement>('button.share-button');
    expect(shareButton).not.toBeNull();
    shareButton?.click();
    await fixture.whenStable();

    expect(share).toHaveBeenCalledOnce();
    const shareData = share.mock.calls[0][0];
    expect(shareData.files[0]).toBeInstanceOf(File);
    expect(shareData.files[0].type).toBe('application/pdf');
  });
});

function restoreProperty(
  target: object,
  property: PropertyKey,
  descriptor: PropertyDescriptor | undefined,
): void {
  if (descriptor) {
    Object.defineProperty(target, property, descriptor);
  } else {
    Reflect.deleteProperty(target, property);
  }
}
