import type { CustomerTier } from '../../shared/types';

export function calculateCustomerTier(visits: number, spent: number): CustomerTier {
  if (visits >= 5 || spent >= 20000) {
    return 'loyal';
  } else if (visits >= 2 || spent >= 5000) {
    return 'regular';
  } else {
    return 'new';
  }
}

export function getTierLabel(tier: CustomerTier): string {
  switch (tier) {
    case 'loyal':
      return '铁杆';
    case 'regular':
      return '熟客';
    case 'new':
      return '新客';
  }
}

export function getTierColor(tier: CustomerTier): string {
  switch (tier) {
    case 'loyal':
      return '#8B2635';
    case 'regular':
      return '#C17817';
    case 'new':
      return '#2F4F4F';
  }
}
