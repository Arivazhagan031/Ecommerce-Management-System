
import { useEffect, useState } from 'react';

function OrderHistory() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const handleCancelOrder = async (orderId) => {
    const user = JSON.parse(
        localStorage.getItem('loggedInUser')
    );

    const confirmCancel = window.confirm(
        'Are you sure you want to cancel this order?'
    );

    if (!confirmCancel) return;

    try {
        const response = await fetch(
            `http://https://ecommerce-backend-99ke.onrender.com/api/orders/cancel/${orderId}`,
            {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    user_id: user.id
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message);
        }

        alert(data.message);

        // Refresh order history
        window.location.reload();

    } catch (error) {
        alert(error.message);
    }
};

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const user = JSON.parse(
                    localStorage.getItem('loggedInUser')
                );

                if (!user || !user.id) {
                    setOrders([]);
                    return;
                }

                const response = await fetch(
                    `http://https://ecommerce-backend-99ke.onrender.com/api/orders/user/${user.id}`
                );

                if (!response.ok) {
                    throw new Error('Failed to fetch orders');
                }

                const data = await response.json();

                // Group products belonging to the same order
                const groupedOrders = Object.values(
                    data.reduce((result, item) => {
                        if (!result[item.order_id]) {
                            result[item.order_id] = {
                                ...item,
                                items: []
                            };
                        }

                        result[item.order_id].items.push(item);

                        return result;
                    }, {})
                );

                setOrders(groupedOrders);

            } catch (error) {
                console.error('Order history error:', error);
                alert('Unable to load order history');
            } finally {
                setLoading(false);
            }
        };

        fetchOrders();
    }, []);

    if (loading) {
        return <h2>Loading orders...</h2>;
    }

    return (
        <div className="order-history">
            <h2>My Order History</h2>

            {orders.length === 0 ? (
                <p>No orders found.</p>
            ) : (
                orders.map(order => (
                    <div className="order-card" key={order.order_id}>
                        <h3>Order ID: {order.order_id}</h3>

                        <p>
                            <strong>Date:</strong>{' '}
                            {new Date(order.created_at).toLocaleString()}
                        </p>

                        <p>
                            <strong>Total:</strong> ₹
                            {Number(order.total_amount).toFixed(2)}
                        </p>

                        <p>
                            <strong>Order Status:</strong>{' '}
                            {order.order_status}
                        </p>

                        <p>
                            <strong>Payment Status:</strong>{' '}
                            {order.payment_status}
                        </p>

                        <h4>Products</h4>

                        {order.items.map((item, index) => (
                            <p key={index}>
                                {item.product_name} -
                                Quantity: {item.quantity} -
                                ₹{Number(item.price).toFixed(2)}
                            </p>
                        ))}

                        <p>
                            <strong>Shipping Address:</strong>{' '}
                            {order.shipping_address}
                        </p>
                        {order.order_status === 'Pending' && (
    <button
        onClick={() => handleCancelOrder(order.order_id)}
        className="cancel-order-btn"
    >
        Cancel Order
    </button>
)}
                    </div>
                ))
            )}
        </div>
    );
}

export default OrderHistory;
