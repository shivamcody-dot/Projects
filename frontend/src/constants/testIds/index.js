// Test IDs for all features of Hibachi Grill & Supreme Buffet
// Follows kebab-case value directives and camelCase keys.

export const NAV = {
  logo: 'nav-logo',
  homeLink: 'nav-home-link',
  menuLink: 'nav-menu-link',
  reservationsLink: 'nav-reservations-link',
  orderLink: 'nav-order-link',
  loginLink: 'nav-login-link',
  adminLink: 'nav-admin-link',
  logoutButton: 'nav-logout-button',
  userGreeting: 'nav-user-greeting'
};

export const LOGIN = {
  emailInput: 'login-email-input',
  passwordInput: 'login-password-input',
  submitButton: 'login-submit-button',
  registerLink: 'login-register-link',
  errorMessage: 'login-error-message'
};

export const REGISTER = {
  nameInput: 'register-name-input',
  emailInput: 'register-email-input',
  passwordInput: 'register-password-input',
  passwordConfirmInput: 'register-password-confirm-input',
  submitButton: 'register-submit-button',
  loginLink: 'register-login-link',
  errorMessage: 'register-error-message'
};

export const MENU = {
  categoryFilter: 'menu-category-filter', // Use data-testid={`menu-category-filter-${category}`}
  menuItemCard: 'menu-item-card',         // Use data-testid={`menu-item-card-${item_id}`}
  addToCartButton: 'menu-item-add-to-cart', // Use data-testid={`menu-item-add-to-cart-${item_id}`}
  vegetarianToggle: 'menu-vegetarian-toggle',
  itemPrice: 'menu-item-price',
  itemDescription: 'menu-item-description'
};

export const RESERVATIONS = {
  form: 'reservation-form',
  guestNameInput: 'reservation-name-input',
  guestEmailInput: 'reservation-email-input',
  guestPhoneInput: 'reservation-phone-input',
  numGuestsInput: 'reservation-guests-input',
  dateInput: 'reservation-date-input',
  timeSlotSelect: 'reservation-time-select',
  specialRequestsInput: 'reservation-special-requests',
  submitButton: 'reservation-submit-button',
  successMessage: 'reservation-success-message',
  errorMessage: 'reservation-error-message',
  listContainer: 'reservation-list-container',
  listItem: 'reservation-list-item'
};

export const CART = {
  container: 'cart-container',
  toggleButton: 'cart-toggle-button',
  itemRow: 'cart-item-row', // Use data-testid={`cart-item-${item_id}`}
  itemQuantity: 'cart-item-quantity',
  itemIncrement: 'cart-item-increment',
  itemDecrement: 'cart-item-decrement',
  totalPrice: 'cart-total-price',
  checkoutButton: 'cart-checkout-button',
  emptyMessage: 'cart-empty-message'
};

export const CHECKOUT = {
  modal: 'checkout-modal',
  nameInput: 'checkout-name-input',
  emailInput: 'checkout-email-input',
  phoneInput: 'checkout-phone-input',
  submitButton: 'checkout-submit-button',
  successMessage: 'checkout-success-message',
  errorMessage: 'checkout-error-message'
};

export const ADMIN = {
  dashboard: 'admin-dashboard',
  statsContainer: 'admin-stats-container',
  totalRevenue: 'admin-stat-revenue',
  totalBookings: 'admin-stat-bookings',
  totalOrders: 'admin-stat-orders',
  bookingsTable: 'admin-bookings-table',
  bookingRow: 'admin-booking-row',
  bookingStatusSelect: 'admin-booking-status-select',
  ordersTable: 'admin-orders-table',
  orderRow: 'admin-order-row',
  orderStatusSelect: 'admin-order-status-select'
};

export const HOME = {
  heroTitle: 'home-hero-title',
  heroSubtitle: 'home-hero-subtitle',
  amenitiesSection: 'home-amenities-section',
  accessibilityFeature: 'home-accessibility-feature',
  popularForSection: 'home-popular-for-section',
  reservationsCTA: 'home-reservations-cta',
  menuCTA: 'home-menu-cta'
};
