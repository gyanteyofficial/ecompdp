export interface Address {
  address: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export const COUNTRIES = [
  'United States',
  'Canada',
  'United Kingdom',
  'Australia',
  'Germany',
  'France',
  'India',
  'Other',
];

export function emptyAddress(): Address {
  return { address: '', city: '', state: '', zip: '', country: 'United States' };
}
