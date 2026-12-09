// Store-wide settings come from the backend (/site-settings/), editable in the
// admin dashboard. These defaults are only a fallback if that request fails.
export const DEFAULT_SETTINGS = {
  storeName: 'co nut & co',
  heroTitleTop: 'PREMIUM QUALITY',
  heroTitleBottom: 'DRY FRUITS',
  heroSubtitle: '',
  footerTagline: '',
  addressText: '',
  phone: '',
  whatsappNumber: '',
  email: '',
  freeShippingThreshold: 3000,
  flatShippingFee: 250,
  bankTransferEnabled: false,
  bankName: '',
  bankAccountTitle: '',
  bankAccountNumber: '',
  bankIban: '',
};

// "+92 326 8232156" -> "923268232156" (for tel: and wa.me links)
export const digitsOnly = (value) => (value || '').replace(/\D/g, '');

export function normalizeSiteSettings(api) {
  return {
    storeName: api.store_name,
    heroTitleTop: api.hero_title_top,
    heroTitleBottom: api.hero_title_bottom,
    heroSubtitle: api.hero_subtitle,
    footerTagline: api.footer_tagline,
    addressText: api.address_text,
    phone: api.phone,
    whatsappNumber: api.whatsapp_number,
    email: api.email,
    freeShippingThreshold: parseFloat(api.free_shipping_threshold),
    flatShippingFee: parseFloat(api.flat_shipping_fee),
    bankTransferEnabled: api.bank_transfer_enabled,
    bankName: api.bank_name,
    bankAccountTitle: api.bank_account_title,
    bankAccountNumber: api.bank_account_number,
    bankIban: api.bank_iban,
  };
}
