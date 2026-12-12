export interface Work {
  id: number;
  brand: string;
  location: string;
  area: string;
  format: string;
}

/** The prime sites shown on the Dhaka route (Gulshan -> Banani -> Mohakhali -> Tejgaon -> Farmgate -> Karwan Bazar). */
export const WORKS: Work[] = [
  { id: 1, brand: 'TRIGGER X', location: 'Gulshan-1 Circle', area: 'Gulshan', format: 'Curved LED' },
  { id: 2, brand: 'NOVA', location: 'Gulshan-2 Circle', area: 'Gulshan', format: 'Gantry LED' },
  { id: 3, brand: 'RIVA', location: 'Banani Road 11 @ Kemal Ataturk Ave', area: 'Banani', format: 'Unipole' },
  { id: 4, brand: 'KAIRO', location: 'Mohakhali Flyover', area: 'Mohakhali', format: 'Flyover banner' },
  { id: 5, brand: 'AURA', location: 'Tejgaon Link Rd', area: 'Tejgaon', format: 'Rooftop' },
  { id: 6, brand: 'VOLT', location: 'Farmgate', area: 'Farmgate', format: 'Building wrap' },
  { id: 7, brand: 'APEX', location: 'Karwan Bazar', area: 'Karwan Bazar', format: 'Unipole' },
];
