export const COLUMNS = [
  { id: 'saved',     label: 'Saved',     color: '#888780', bg: '#F1EFE8' },
  { id: 'applied',   label: 'Applied',   color: '#185FA5', bg: '#E6F1FB' },
  { id: 'interview', label: 'Interview', color: '#3C3489', bg: '#EEEDFE' },
  { id: 'offer',     label: 'Offer',     color: '#0F6E56', bg: '#E1F5EE' },
  { id: 'rejected',  label: 'Rejected',  color: '#A32D2D', bg: '#FCEBEB' },
]

export const COLUMN_MAP = Object.fromEntries(COLUMNS.map(c => [c.id, c]))
