import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
import { createPaymentIntent, confirmPayment } from '../api/pay';
import { useState } from 'react';
import Header from '../components/head';
import './PaymentPage.css';

const PaymentPage = () => {
    const stripe = useStripe();
    const elements = useElements();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handlePayment = async () => {
        if (!stripe || !elements) return;
        setLoading(true);
        setError(null);

        try {
            const { clientSecret } = await createPaymentIntent(1000);

            const result = await stripe.confirmCardPayment(clientSecret, {
                payment_method: {
                    card: elements.getElement(CardElement),
                    billing_details: {
                        name: 'Test User',
                        email: 'test@example.com'
                    }
                }
            });

            if (result.error) throw new Error(result.error.message);
            if (result.paymentIntent.status === 'succeeded') {
                alert('Payment successful!');
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div style={{ background: "#ff6b9d" }}>
                <div className="main" style={{ padding: "1em", boxSizing: "border-box" }}>
                    <Header />
                </div>
            </div>
            <div className="payment-container">
                <div className="payment-card">
                    <h2 className="payment-title">Secure Payment</h2>
                    <p className="payment-subtitle">Complete your purchase by entering your card details</p>

                    <div className="payment-amount">
                        <span className="amount-label">Total Amount:</span>
                        <span className="amount-value">$10.00</span>
                    </div>

                    <div className="card-element-container">
                        <CardElement
                            options={{
                                style: {
                                    base: {
                                        fontSize: '16px',
                                        color: '#32325d',
                                        fontFamily: '"Helvetica Neue", Helvetica, sans-serif',
                                        '::placeholder': {
                                            color: '#aab7c4',
                                        },
                                    },
                                    invalid: {
                                        color: '#fa755a',
                                        iconColor: '#fa755a',
                                    },
                                },
                                hidePostalCode: true,
                            }}
                        />
                    </div>

                    {error && <div className="error-message">{error}</div>}

                    <button
                        onClick={handlePayment}
                        disabled={!stripe || loading}
                        className="pay-button"
                    >
                        {loading ? (
                            <>
                                <span className="spinner"></span>
                                Processing...
                            </>
                        ) : (
                            'Pay Now - $10.00'
                        )}
                    </button>

                    <div className="security-note">
                        <div className="lock-icon">🔒</div>
                        <span>Your payment details are encrypted and secure</span>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PaymentPage;