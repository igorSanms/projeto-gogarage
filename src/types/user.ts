export type ProfileTab = 'dados' | 'salvos';

export type SellTab = 'novo' | 'anuncios' | 'loja' | 'carteira' | 'lista10';

export interface UserProfile {
  firstName: string;
  lastName: string;
  email: string;
  cpf: string;
  avatarUrl: string;
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
  uf: string;
  instagram: string;
  facebook: string;
  whatsapp: string;
  isStore: boolean;
  storeName: string;
  storeBio: string;
}

export interface NotificationPreferences {
  commentsAndReplies: boolean;
  lista10: boolean;
  instagram: boolean;
  savedCars: boolean;
  otherAccountNotices: boolean;
}

export interface WalletTransaction {
  id: string;
  label: string;
  amount: number;
  dateText: string;
}

export const DEFAULT_USER_PROFILE: UserProfile = {
  firstName: 'Visitante',
  lastName: '',
  email: 'visitante@gogarage.com.br',
  cpf: '',
  avatarUrl: '',
  cep: '',
  street: '',
  number: '',
  complement: '',
  neighborhood: '',
  city: '',
  uf: '',
  instagram: '',
  facebook: '',
  whatsapp: '',
  isStore: false,
  storeName: '',
  storeBio: '',
};

export const DEFAULT_NOTIFICATIONS: NotificationPreferences = {
  commentsAndReplies: true,
  lista10: true,
  instagram: true,
  savedCars: true,
  otherAccountNotices: true,
};

export function getUserInitials(
  profile: Pick<UserProfile, 'firstName' | 'lastName'>
): string {
  const parts = [profile.firstName, profile.lastName]
    .map((p) => p.trim())
    .filter(Boolean);
  if (parts.length === 0) return 'V';
  return parts
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();
}