import axios from "axios";
import { loadStripe } from "@stripe/stripe-js";

export const stripePromise = loadStripe('pk_test_51S5RYw2NrbLzoCswgXXICgigccjyQAZCIMo4TcIPl0gB1dOZMvRGxANF1M62nTEbfgsrwfONnaW10AYK4EvVCG0V00CfEgqHa7');

const createConfig = () => {
    const user = JSON.parse(localStorage.getItem("user")) || {};
    return {
        headers: {
            'Authorization': user.name || '',
            'Content-Type': 'application/json'
        }
    };
};

const API_BASE_URL = 'http://localhost:3001/api';

export const createPaymentIntent = async (amount, currency = 'usd') => {
    try {
        const response = await axios.post(
            `${API_BASE_URL}/create-payment-intent`,
            { amount, currency },
            createConfig()
        );
        return response.data;
    } catch (error) {
        console.error('Failed to create a payment intention:', error.response?.data || error.message);
        throw error;
    }
};

export const confirmPayment = async (stripe, clientSecret, paymentMethod) => { 
    try {
        const result = await stripe.confirmCardPayment(clientSecret, {
            payment_method: paymentMethod,
            billing_details: { 
                name: 'Test User',
                email: 'test@example.com'
            }
        });
        return result;
    } catch (error) {
        console.error('Payment confirmation failed:', error.message);
        throw error;
    }
};

export default {
    createPaymentIntent,
    confirmPayment
};