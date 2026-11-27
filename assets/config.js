/* Krishika Apparels — site settings. Edit and re-upload. */
window.KR_CONFIG = {
  /* HERO (first screen). Leave blank to use the animated ikat weave.
     heroVideo: short silent loop, e.g. 'images/hero/hero.mp4' (aim < 4 MB, 1280x720, H.264). heroVideoMobile: smaller/portrait file (optional).
     heroPoster: still image shown before the video loads and when motion is reduced, e.g. 'images/hero/poster.jpg'.
     heroProducts: slugs shown in the floating product card, e.g. ['cotton-ikat-saree-indigo']. Blank = featured sarees. */
  heroVideo: '', heroVideoMobile: '', heroPoster: '', heroProducts: [],
  storeName: 'Krishika Apparels',
  currency: '₹',
  /* ORDER / FORM DELIVERY on GitHub Pages: create a free form at https://formspree.io (or https://web3forms.com) and paste the
     endpoint here, e.g. 'https://formspree.io/f/abcdwxyz'. For Web3Forms use 'https://api.web3forms.com/submit' and set formAccessKey.
     Without this (and without a WhatsApp number below) orders cannot be sent from a GitHub Pages site. */
  formEndpoint: '',
  formAccessKey: '',
  /* Your WhatsApp number in international format, digits only (e.g. '919876543210'). Leave '' to hide the button. */
  whatsapp: '',
  /* Support email shown on the site. Leave '' to hide. */
  supportEmail: '',
  /* Flat shipping fee in rupees. Use null to show "confirmed by our team" (orders are then priced without shipping). */
  shippingFlat: null,
  /* Coupons. SAMPLE ONLY — change or remove before launch. Coupons are checked in the browser, so you should
     verify the coupon and total on each order you receive. */
  coupons: [
    { code: 'WELCOME10', percent: 10, amount: 0, min: 1500, active: true }
  ]
};
