const axios = require('axios');
const crypto = require('crypto');

// Khalti API Configuration
const KHALTI_SECRET_KEY = process.env.KHALTI_SECRET_KEY || 'test_secret_key_f59e8b7d18b4499ca40f68195a846e9b';
const KHALTI_BASE_URL = 'https://khalti.com/api/v2';

// Initialize Khalti Payment
const initiatePayment = async (amount, purchaseOrderId, purchaseOrderName, returnUrl, websiteUrl) => {
    try {
        const payload = {
            return_url: returnUrl,
            website_url: websiteUrl,
            amount: amount * 100, // Convert to paisa (1 Rs = 100 paisa)
            purchase_order_id: purchaseOrderId,
            purchase_order_name: purchaseOrderName,
        };

        const response = await axios.post(
            `${KHALTI_BASE_URL}/epayment/initiate/`,
            payload,
            {
                headers: {
                    'Authorization': `Key ${KHALTI_SECRET_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        console.error('Khalti initiate payment error:', error.response?.data || error.message);
        return {
            success: false,
            error: error.response?.data?.detail || 'Failed to initiate Khalti payment'
        };
    }
};

// Verify Khalti Payment
const verifyPayment = async (pidx) => {
    try {
        const response = await axios.post(
            `${KHALTI_BASE_URL}/epayment/lookup/`,
            { pidx },
            {
                headers: {
                    'Authorization': `Key ${KHALTI_SECRET_KEY}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        return {
            success: true,
            data: response.data
        };
    } catch (error) {
        console.error('Khalti verify payment error:', error.response?.data || error.message);
        return {
            success: false,
            error: error.response?.data?.detail || 'Failed to verify Khalti payment'
        };
    }
};

module.exports = {
    initiatePayment,
    verifyPayment
};
