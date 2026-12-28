
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function Checkout({ cart, totalPrice, setCart }) {
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleOrder = async (e) => {
    e.preventDefault();

    if (cart.length === 0) {
      alert('Your cart is empty!');
      return;
    }

    const savedUser = localStorage.getItem('loggedInUser');

    if (!savedUser) {
      alert('Please login first!');
      return;
    }

    let user;

    try {
      user = JSON.parse(savedUser);
    } catch {
      alert('Invalid customer login. Please login again.');
      return;
    }

    if (!user || !user.id) {
      alert('Customer ID not found. Please login again.');
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        user_id: user.id,
        shipping_address:
          name + ', ' +
          phone + ', ' +
          address + ', ' +
          city + ' - ' +
          pincode,

        items: cart.map(product => ({
          product_id: product.id,
          quantity: 1,
          price: Number(product.price)
        }))
      };

      const response = await fetch(
        'http://https://ecommerce-backend-99ke.onrender.com/api/orders',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(orderData)
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Order failed');
      }

      // Show order confirmation
      alert(
        'Order placed successfully!\n\n' +
        'Order ID: ' + data.order_id + '\n' +
        'Customer: ' + name + '\n' +
        'Email: ' + email + '\n' +
        'Phone: ' + phone + '\n' +
        'City: ' + city + '\n' +
        'Total Amount: ₹' +
        Number(data.total_amount).toFixed(2)
      );

      // Clear cart
      setCart([]);

      // Move to Payment page with Order ID
      navigate(`/payment?orderId=${data.order_id}`);

    } catch (error) {
      console.error('Order error:', error);
      alert(error.message || 'Unable to place order!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="checkout-container">
      <div className="checkout-box">

        <h2>Checkout</h2>

        <form onSubmit={handleOrder}>

          <label>Customer Name</label>
          <input
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          <label>Email Address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Phone Number</label>
          <input
            type="tel"
            placeholder="Enter phone number"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            required
          />

          <label>Delivery Address</label>
          <textarea
            placeholder="Enter your delivery address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            required
          />

          <label>City</label>
          <input
            type="text"
            placeholder="Enter your city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            required
          />

          <label>PIN Code</label>
          <input
            type="text"
            placeholder="Enter PIN code"
            value={pincode}
            onChange={(e) => setPincode(e.target.value)}
            required
          />

          <h3>Order Summary</h3>

          {cart.map((product, index) => (
            <p key={index}>
              {product.name} - ₹{product.price}
            </p>
          ))}

          <h3>
            Total Price: ₹{totalPrice.toFixed(2)}
          </h3>

          <button type="submit" disabled={loading}>
            {loading ? 'Placing Order...' : 'Place Order'}
          </button>

        </form>
      </div>
    </div>
  );
}

export default Checkout;
