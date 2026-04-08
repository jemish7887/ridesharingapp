const axios = require('axios');
const crypto = require('crypto');

// eSewa API Configuration
const ESEWA_MERCHANT_ID = process.env.ESEWA_MERCHANT_ID || 'EPAYTEST';
const ESEWA_SECRET_KEY = process.env.ESEWA_SECRET_KEY || '8gBm/:&EnhH.1/q';
const ESEWA_PAYMENT_URL = process.env.ESEWA_PAYMENT_URL || 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';
const ESEWA_VERIFY_URL = process.env.ESEWA_VERIFY_URL || 'https://rc-epay.esewa.com.np/api/epay/transaction/status/';

// Generate eSewa Payment Form Data
const initiatePayment = (amount, transactionUuid, productCode, successUrl, failureUrl) => {
    const totalAmount = amount.toString();
    const taxAmount = '0';
    const productServiceCharge = '0';
    const productDeliveryCharge = '0';

    // Create signature
    const message = `total_amount=${totalAmount},transaction_uuid=${transactionUuid},product_code=${productCode}`;
    const signature = crypto
        .createHmac('sha256', ESEWA_SECRET_KEY)
        .update(message)
        .digest('base64');

    return {
        success: true,
        data: {
            payment_url: ESEWA_PAYMENT_URL,
            form_data: {
                amount: totalAmount,
                tax_amount: taxAmount,
                total_amount: totalAmount,
                transaction_uuid: transactionUuid,
                product_code: productCode,
                product_service_charge: productServiceCharge,
                product_delivery_charge: productDeliveryCharge,
                success_url: successUrl,
                failure_url: failureUrl,
                signed_field_names: 'total_amount,transaction_uuid,product_code',
                signature: signature
            }
        }
    };
};

// Verify eSewa Payment
const verifyPayment = async (transactionUuid) => {
    try {
        const response = await axios.get(
            `${ESEWA_VERIFY_URL}?product_code=${ESEWA_MERCHANT_ID}&total_amount=&transaction_uuid=${transactionUuid}`,
            {
                headers: {
                    'Content-Type': 'application/json'
                }
            }
        );

        if (response.data.status === 'COMPLETE') {
            return {
                success: true,
                data: response.data
            };
        } else {
            return {
                success: false,
                error: 'Payment not completed'
            };
        }
    } catch (error) {
        console.error('eSewa verify payment error:', error.response?.data || error.message);
        return {
            success: false,
            error: error.response?.data?.message || 'Failed to verify eSewa payment'
        };
    }
};

module.exports = {
    initiatePayment,
    verifyPayment
};
