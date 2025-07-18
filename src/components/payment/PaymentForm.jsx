import React, { useState } from 'react';
import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import Button from '../common/Button';
import toast from 'react-hot-toast';

const CardElementOptions = {
  style: {
    base: {
      fontSize: '16px',
      color: '#424770',
      '::placeholder': {
        color: '#aab7c4',
      },
      fontFamily: 'system-ui, -apple-system, sans-serif',
    },
    invalid: {
      color: '#9e2146',
    },
  },
  hidePostalCode: false, // Show postal code field for complete testing
};

const PaymentForm = ({ 
  amount, 
  campName, 
  registrationData, 
  onPaymentSuccess, 
  onPaymentError, 
  loading, 
  setLoading 
}) => {
  const stripe = useStripe();
  const elements = useElements();
  const [paymentError, setPaymentError] = useState(null);
  const [processingStep, setProcessingStep] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!stripe || !elements) {
      toast.error('Stripe has not loaded yet. Please try again.');
      return;
    }

    const cardElement = elements.getElement(CardElement);

    if (!cardElement) {
      toast.error('Card information is required.');
      return;
    }

    setLoading(true);
    setPaymentError(null);
    setProcessingStep('Initializing payment...');

    console.log('🔄 Starting payment process...');
    console.log('📊 Payment data:', { amount, campName, registrationData });

    try {
      // Create payment intent on backend
      setProcessingStep('Creating payment intent...');
      console.log('📡 Sending request to backend...');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/create-payment-intent`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('access-token')}`,
        },
        body: JSON.stringify({
          amount: Math.round(amount * 100), // Convert to cents
          currency: 'usd',
          campName,
          registrationData,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      console.log('✅ Backend response received');
      const { client_secret, error } = await response.json();
      console.log('🔑 Client secret received:', client_secret ? 'Yes' : 'No');

      if (error) {
        throw new Error(error);
      }

      // Confirm payment with Stripe
      setProcessingStep('Processing card payment...');
      console.log('💳 Confirming payment with Stripe...');
      toast.loading('Processing payment...', { id: 'payment-processing' });
      
      const { error: stripeError, paymentIntent } = await stripe.confirmCardPayment(
        client_secret,
        {
          payment_method: {
            card: cardElement,
            billing_details: {
              name: registrationData.name,
              email: registrationData.email,
              phone: registrationData.phone,
            },
          },
        }
      );

      if (stripeError) {
        console.error('❌ Stripe payment failed:', stripeError);
        toast.dismiss('payment-processing');
        toast.error(`Payment failed: ${stripeError.message}`);
        setPaymentError(stripeError.message);
        onPaymentError(stripeError.message);
      } else if (paymentIntent.status === 'succeeded') {
        setProcessingStep('Payment successful! Completing registration...');
        console.log('✅ Payment succeeded!', paymentIntent);
        toast.dismiss('payment-processing');
        toast.success('🎉 Payment successful! Completing registration...', {
          duration: 2000,
          position: 'top-center',
        });
        onPaymentSuccess(paymentIntent);
      } else {
        console.log('⚠️ Payment status:', paymentIntent.status);
        toast.dismiss('payment-processing');
        toast.error(`Unexpected payment status: ${paymentIntent.status}`);
        setPaymentError(`Payment status: ${paymentIntent.status}`);
        onPaymentError(`Payment status: ${paymentIntent.status}`);
      }
    } catch (error) {
      console.error('💥 Payment process error:', error);
      toast.dismiss('payment-processing');
      toast.error(`Payment failed: ${error.message || 'An unexpected error occurred'}`);
      setPaymentError(error.message || 'An unexpected error occurred');
      onPaymentError(error.message || 'An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Payment Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">Payment Summary</h4>
        <div className="text-blue-800">
          <p><strong>Camp:</strong> {campName}</p>
          <p><strong>Amount:</strong> ${amount.toFixed(2)} USD</p>
          <p><strong>Participant:</strong> {registrationData.name}</p>
        </div>
      </div>

      {/* Card Information */}
      <div className="space-y-4">
        <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
          <h4 className="font-medium text-blue-900 mb-2">💳 Enter Card Details</h4>
          <p className="text-blue-800 text-sm">
            Use the exact test card details provided below. Make sure to fill all fields correctly.
          </p>
        </div>
        
        <div className="border border-gray-300 rounded-md p-3 bg-white">
          <CardElement options={CardElementOptions} />
        </div>

        {paymentError && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3">
            <p className="text-red-700 text-sm">
              <svg className="w-4 h-4 inline mr-2" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
              {paymentError}
            </p>
          </div>
        )}

        {/* Security Notice */}
        <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
          <div className="flex items-start">
            <svg className="w-5 h-5 text-green-500 mr-2 mt-0.5 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M2.166 4.999A11.954 11.954 0 0010 1.944 11.954 11.954 0 0017.834 5c.11.65.166 1.32.166 2.001 0 5.225-3.34 9.67-8 11.317C5.34 16.67 2 12.225 2 7c0-.682.057-1.35.166-2.001zm11.541 3.708a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            <div>
              <p className="text-sm font-medium text-gray-900">Secure Payment</p>
              <p className="text-xs text-gray-600">
                Your payment information is encrypted and secure. We use Stripe for processing payments.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Button */}
      <Button
        type="submit"
        variant="primary"
        fullWidth
        size="lg"
        loading={loading}
        disabled={!stripe || loading}
        className="relative"
      >
        {loading ? (
          <div className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
            <span>{processingStep || 'Processing Payment...'}</span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            <span>Pay ${amount.toFixed(2)} & Register</span>
          </div>
        )}
      </Button>

      {/* Test Card Notice */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
        <div className="text-yellow-800 text-sm space-y-2">
          <p><strong>Test Mode - Use these test details:</strong></p>
          <ul className="list-disc list-inside space-y-1 ml-4">
            <li><strong>Card Number:</strong> 4242424242424242</li>
            <li><strong>Expiry:</strong> Any future date (e.g., 12/30)</li>
            <li><strong>CVC:</strong> Any 3 digits (e.g., 123)</li>
            <li><strong>ZIP Code:</strong> Any 5 digits (e.g., 12345)</li>
          </ul>
          <p className="text-xs mt-2">
            ⚠️ <strong>Important:</strong> Use exactly these test values. Random numbers may cause payment failures in test mode.
          </p>
        </div>
      </div>
    </form>
  );
};

export default PaymentForm;
