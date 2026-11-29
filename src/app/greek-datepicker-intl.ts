import { Injectable } from '@angular/core';
import { MatDatepickerIntl } from '@angular/material/datepicker';

@Injectable()
export class GreekDatepickerIntl extends MatDatepickerIntl {
  override calendarLabel = 'Ημερολόγιο';
  override openCalendarLabel = 'Άνοιγμα ημερολογίου';
  override closeCalendarLabel = 'Κλείσιμο ημερολογίου';
  override prevMonthLabel = 'Προηγούμενος μήνας';
  override nextMonthLabel = 'Επόμενος μήνας';
  override prevYearLabel = 'Προηγούμενο έτος';
  override nextYearLabel = 'Επόμενο έτος';
  override prevMultiYearLabel = 'Προηγούμενα 24 έτη';
  override nextMultiYearLabel = 'Επόμενα 24 έτη';
  override switchToMonthViewLabel = 'Επιλογή ημερομηνίας';
  override switchToMultiYearViewLabel = 'Επιλογή μήνα και έτους';
  override startDateLabel = 'Ημερομηνία έναρξης';
  override endDateLabel = 'Ημερομηνία λήξης';
  override comparisonDateLabel = 'Ημερομηνία σύγκρισης';

  override formatYearRangeLabel(start: string, end: string): string {
    return `${start} έως ${end}`;
  }
}
