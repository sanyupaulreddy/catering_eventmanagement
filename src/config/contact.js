// Public business contact is supplied at build time; no private values belong here.
const phone = (import.meta.env.VITE_PUBLIC_PHONE || '').replace(/[^0-9]/g, '');
export const contactPhone = phone;
export const telephoneUrl = phone ? `tel:+${phone}` : '';
export const whatsappUrl = phone ? `https://wa.me/${phone}?text=${encodeURIComponent('Hello WOWFOOD, I would like to enquire about catering and event services.')}` : '';
