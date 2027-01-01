/** The company that runs openwa.dev and sells dashboard licenses. Checked against Companies House on 1 January 2027. */
export const COMPANY = {
  name: 'IDK UNO LTD',
  number: '10034099',
  address: 'Office 17, 27-37 Aquis House, Station Road, Hayes, UB3 4DX, United Kingdom',
  email: 'info@idk.uno',
} as const;

export const LEGAL_PAGES = [
  { path: '/terms', label: 'Terms' },
  { path: '/privacy', label: 'Privacy' },
  { path: '/refunds', label: 'Refunds' },
  { path: '/contact', label: 'Contact' },
] as const;
