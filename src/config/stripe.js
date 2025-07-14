// Stripe Configuration
// Add your Stripe keys here

// For frontend (publishable key - safe to expose)
export const STRIPE_PUBLISHABLE_KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_your_publishable_key_here';

// Note: Secret key should be added to backend .env file
// STRIPE_SECRET_KEY=sk_test_your_secret_key_here
