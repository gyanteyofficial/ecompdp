import { Component, Input, forwardRef } from '@angular/core';
let nextInstanceId = 0;
import { CommonModule } from '@angular/common';
import {
  FormsModule,
  ControlValueAccessor,
  Validator,
  AbstractControl,
  ValidationErrors,
  NG_VALUE_ACCESSOR,
  NG_VALIDATORS,
} from '@angular/forms';
import { Address, COUNTRIES, emptyAddress } from '../../models/address.model';

/**
 * Reusable address input group (street, city, state, zip, country).
 * Works as a form control via ControlValueAccessor, so it can be dropped
 * into either reactive forms (formControlName="address") or template-driven
 * forms ([(ngModel)]="model.address") anywhere an Address is needed.
 */
@Component({
  selector: 'app-address-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './address-form.html',
  styleUrl: './address-form.css',
  providers: [
    { provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => AddressForm), multi: true },
    { provide: NG_VALIDATORS, useExisting: forwardRef(() => AddressForm), multi: true },
  ],
})
export class AddressForm implements ControlValueAccessor, Validator {
  /** Show validation messages even before a field has been touched (e.g. after a failed submit). */
  @Input() showErrors = false;
  @Input() requireState = true;
  @Input() requireZip = true;
  @Input() zipPattern: RegExp | null = null;

  countries = COUNTRIES;
  value: Address = emptyAddress();
  disabled = false;
  touchedFields = new Set<string>();
  private readonly instanceId = nextInstanceId++;

  private onChange: (value: Address) => void = () => {};
  private onTouched: () => void = () => {};

  writeValue(value: Address | null): void {
    this.value = value ? { ...emptyAddress(), ...value } : emptyAddress();
  }

  registerOnChange(fn: (value: Address) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  idFor(field: string): string {
    return `address-form-${this.instanceId}-${field}`;
  }

  update<K extends keyof Address>(field: K, fieldValue: Address[K]): void {
    this.value = { ...this.value, [field]: fieldValue };
    this.onChange(this.value);
  }

  markTouched(field: string): void {
    this.touchedFields.add(field);
    this.onTouched();
  }

  validate(_control: AbstractControl): ValidationErrors | null {
    const fieldErrors = this.fieldErrors();
    return Object.keys(fieldErrors).length ? { address: fieldErrors } : null;
  }

  fieldErrors(): Record<string, true> {
    const errors: Record<string, true> = {};
    if (!this.value.address?.trim()) errors['address'] = true;
    if (!this.value.city?.trim()) errors['city'] = true;
    if (this.requireState && !this.value.state?.trim()) errors['state'] = true;
    if (this.requireZip && !this.value.zip?.trim()) errors['zip'] = true;
    if (this.zipPattern && this.value.zip && !this.zipPattern.test(this.value.zip)) errors['zipFormat'] = true;
    return errors;
  }

  isInvalid(field: string): boolean {
    const errors = this.fieldErrors();
    const relevant = field === 'zip' ? (errors['zip'] || errors['zipFormat']) : errors[field];
    return !!relevant && (this.showErrors || this.touchedFields.has(field));
  }
}
