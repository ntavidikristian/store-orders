import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { MatDialogModule, MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { OrderReviewData } from '../../models/product.model';
import { OrderPdfService } from '../../services/order-pdf.service';

@Component({
  selector: 'app-order-review-dialog',
  imports: [MatButtonModule, MatDialogModule, MatIconModule, MatProgressSpinnerModule],
  templateUrl: './order-review-dialog.component.html',
  styleUrl: './order-review-dialog.component.scss',
})
export class OrderReviewDialogComponent implements OnInit, OnDestroy {
  protected readonly order = inject<OrderReviewData>(MAT_DIALOG_DATA);
  protected readonly pdfFile = signal<File | null>(null);
  protected readonly pdfUrl = signal<string | null>(null);
  protected readonly pdfError = signal<string | null>(null);
  protected readonly shareError = signal<string | null>(null);
  protected readonly pdfLoading = signal(true);
  protected readonly canSharePdf = computed(() => {
    const file = this.pdfFile();
    return (
      file !== null &&
      typeof navigator !== 'undefined' &&
      typeof navigator.canShare === 'function' &&
      typeof navigator.share === 'function' &&
      navigator.canShare({ files: [file] })
    );
  });
  protected readonly trustedPdfUrl = computed<SafeResourceUrl | null>(() => {
    const url = this.pdfUrl();
    return url ? this.sanitizer.bypassSecurityTrustResourceUrl(url) : null;
  });
  protected readonly fileName = `langano-order-${new Date().toISOString().slice(0, 10)}.pdf`;

  private readonly sanitizer = inject(DomSanitizer);
  private readonly pdfService = inject(OrderPdfService);
  private readonly dialogRef = inject(MatDialogRef<OrderReviewDialogComponent>);

  ngOnInit(): void {
    void this.createPreview();
  }

  ngOnDestroy(): void {
    const url = this.pdfUrl();
    if (url) {
      URL.revokeObjectURL(url);
    }
  }

  protected async createPreview(): Promise<void> {
    this.pdfLoading.set(true);
    this.pdfError.set(null);
    this.shareError.set(null);
    try {
      const blob = await this.pdfService.createOrderPdf(this.order);
      const previousUrl = this.pdfUrl();
      if (previousUrl) {
        URL.revokeObjectURL(previousUrl);
      }
      this.pdfUrl.set(URL.createObjectURL(blob));
      this.pdfFile.set(
        typeof File === 'undefined' ? null : new File([blob], this.fileName, { type: blob.type }),
      );
    } catch (error: unknown) {
      this.pdfError.set(
        error instanceof Error ? error.message : 'Παρουσιάστηκε σφάλμα κατά τη δημιουργία του PDF.',
      );
    } finally {
      this.pdfLoading.set(false);
    }
  }

  protected async sharePdf(): Promise<void> {
    const file = this.pdfFile();
    if (!file || !this.canSharePdf()) {
      return;
    }

    this.shareError.set(null);
    try {
      await navigator.share({
        files: [file],
        title: 'Παραγγελία Langano',
        text: `Παραγγελία για το κατάστημα ${this.order.storeName.trim()}.`,
      });
    } catch (error: unknown) {
      if (error instanceof Error && error.name === 'AbortError') {
        return;
      }
      this.shareError.set('Δεν ήταν δυνατή η κοινοποίηση του PDF. Δοκιμάστε να το κατεβάσετε.');
    }
  }

  protected close(): void {
    this.dialogRef.close();
  }
}
