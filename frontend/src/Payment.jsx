
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';

function Payment() {
    const [paymentMethod, setPaymentMethod] = useState('COD');
    const [loading, setLoading] = useState(false);

    const [searchParams] = useSearchParams();
    const navigate = useNavigate();

    const orderId = searchParams.get('orderId');

    const handlePayment = async () => {
        if (!orderId) {
            alert('Order ID is missing. Please place an order first.');
            return;
        }

        const user = JSON.parse(
            localStorage.getItem('loggedInUser')
        );

        if (!user) {
            alert('Please login first.');
            navigate('/login');
            return;
        }

        const confirmPayment = window.confirm(
            'Confirm your payment method?'
        );

        if (!confirmPayment) return;

        setLoading(true);

        try {
            const response = await fetch(
                'http://https://ecommerce-backend-99ke.onrender.com/api/payments',
                {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        order_id: Number(orderId),
                        payment_method: paymentMethod
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message);
            }

            alert(
                'Payment recorded successfully!\n' +
                'Payment Status: ' + data.payment_status
            );

            navigate('/order-history');

        } catch (error) {
            alert(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="payment-container">
            <div className="payment-box">

                <h2>Payment</h2>

                <p>
                    <strong>Order ID:</strong> {orderId || 'Not available'}
                </p>

                <h3>Select Payment Method</h3>

                <label>
                    <input
                        type="radio"
                        value="COD"
                        checked={paymentMethod === 'COD'}
                        onChange={(e) =>
                            setPaymentMethod(e.target.value)
                        }
                    />
                    Cash on Delivery
                </label>

                <label>
                    <input
                        type="radio"
                        value="Online"
                        checked={paymentMethod === 'Online'}
                        onChange={(e) =>
                            setPaymentMethod(e.target.value)
                        }
                    />
                    Demo Online Payment
                </label>

                <button
                    onClick={handlePayment}
                    disabled={loading}
                >
                    {loading ? 'Processing...' : 'Confirm Payment'}
                </button>

            </div>
        </div>
    );
}

export default Payment;
