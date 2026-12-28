import Payment from './Payment';
import OrderHistory from './OrderHistory';
import { useState, useEffect } from 'react';

import {
  BrowserRouter,
  Routes,
  Route,
  Link
} from 'react-router-dom';

import Login from './Login';
import Register from './Register';
import Checkout from './Checkout';

import smartwatch from './assets/smartwatch.jpg';
import headphones from './assets/headphones.jpg';
import speaker from './assets/speaker.jpg';

import './App.css';

function App() {

  const [search, setSearch] = useState('');
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);

  // Store logged-in customer details
  const [loggedInUser, setLoggedInUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem('loggedInUser');
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [backendMessage, setBackendMessage] = useState('');

  // Fetch products from database
  useEffect(() => {
    fetch('http://https://ecommerce-backend-99ke.onrender.com/api/products')
      .then(response => {
        if (!response.ok) {
          throw new Error('Failed to fetch products');
        }
        return response.json();
      })
      .then(data => {
        setProducts(data);
      })
      .catch(error => {
        console.log('Product fetching error:', error);
      });
  }, []);

  // Check backend connection
  useEffect(() => {
    fetch('http://https://ecommerce-backend-99ke.onrender.com/')
      .then(response => response.text())
      .then(data => setBackendMessage(data))
      .catch(() => {
        setBackendMessage('Backend connection failed');
      });
  }, []);

  // Product images
  const productImages = {
    'smartwatch.jpg': smartwatch,
    'headphones.jpg': headphones,
    'speaker.jpg': speaker
  };

  // Search products
  const filteredProducts = products.filter(product =>
    product.name.toLowerCase().includes(search.toLowerCase())
  );

  // Add to cart
  const addToCart = (product) => {
    setCart([...cart, product]);
    alert(product.name + ' added to cart!');
  };

  // Remove from cart
  const removeFromCart = (indexToRemove) => {
    const updatedCart = cart.filter(
      (product, index) => index !== indexToRemove
    );

    setCart(updatedCart);
  };

  // Calculate total price
  const totalPrice = cart.reduce((total, product) => {
    return total + Number(
      String(product.price).replace(/[^0-9.]/g, '')
    );
  }, 0);

  // Logout customer
  const handleLogout = () => {
    localStorage.removeItem('loggedInUser');
    setLoggedInUser(null);
    alert('Logged out successfully!');
  };

  return (
    <BrowserRouter>

      {/* Navigation Bar */}
      <nav className="navbar">

        <h2>E-Mart</h2>

        <div className="nav-links">

          <Link to="/">Home</Link>

          <Link to="/products">Products</Link>

          <Link to="/cart">
            Cart ({cart.length})
          </Link>

          <Link to="/checkout">Checkout</Link>
          <Link to="/order-history">My Orders</Link>

          {loggedInUser ? (
            <>
              <span>
                Welcome, {loggedInUser.name}
              </span>

              <button onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>

              <Link to="/register">Register</Link>
            </>
          )}

        </div>

      </nav>

      <Routes>

        {/* Home Page */}
        <Route
          path="/"
          element={
            <section className="hero">

              <p>{backendMessage}</p>

              <h1>Welcome to E-Mart</h1>

              <p>
                Find the best products at affordable prices.
              </p>

              <Link to="/products">
                <button>Shop Now</button>
              </Link>

            </section>
          }
        />

        {/* Products Page */}
        <Route
          path="/products"
          element={
            <>
              <div className="search">

                <input
                  type="text"
                  placeholder="Search your products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />

              </div>

              <section className="products">

                <h2>Our Products</h2>

                <div className="product-container">

                  {filteredProducts.length > 0 ? (

                    filteredProducts.map((product) => (

                      <div
                        className="product-card"
                        key={product.id}
                      >

                        <img
                          src={productImages[product.image]}
                          alt={product.name}
                        />

                        <h3>{product.name}</h3>

                        <p>{product.description}</p>

                        <p>Price: ₹{product.price}</p>

                        <p>Category: {product.category}</p>

                        <p>Stock: {product.stock}</p>

                        <button
                          onClick={() => addToCart(product)}
                        >
                          Add to Cart
                        </button>

                      </div>

                    ))

                  ) : (

                    <p>No products found.</p>

                  )}

                </div>

              </section>
            </>
          }
        />
        <Route
  path="/payment"
  element={
    loggedInUser ? (
      <Payment />
    ) : (
      <div>
        <h2>Please Login First</h2>
        <Link to="/login">
          <button>Go to Login</button>
        </Link>
      </div>
    )
  }
/>

        {/* Shopping Cart */}
        <Route
          path="/cart"
          element={
            <section className="cart-section">

              <h2>Shopping Cart</h2>

              {cart.length === 0 ? (

                <p>Your cart is empty.</p>

              ) : (

                cart.map((product, index) => (

                  <div
                    className="cart-item"
                    key={index}
                  >

                    <img
                      src={productImages[product.image]}
                      alt={product.name}
                    />

                    <div>

                      <h3>{product.name}</h3>

                      <p>₹{product.price}</p>

                      <button
                        onClick={() => removeFromCart(index)}
                      >
                        Remove
                      </button>

                    </div>

                  </div>

                ))

              )}

              <h3 className="cart-total">
                Total Price: ₹{totalPrice.toFixed(2)}
              </h3>

              <button
                className="checkout-btn"
                onClick={() => {
                  if (cart.length === 0) {
                    alert('Your cart is empty!');
                  } else if (!loggedInUser) {
                    alert('Please login before checkout!');
                    window.location.href = '/login';
                  } else {
                    window.location.href = '/checkout';
                  }
                }}
              >
                Proceed to Checkout
              </button>

            </section>
          }
        />

        {/* Login Page */}
        <Route
          path="/login"
          element={
            <Login
              setLoggedInUser={setLoggedInUser}
            />
          }
        />

        {/* Register Page */}
        <Route
          path="/register"
          element={<Register />}
        />
        <Route
  path="/order-history"
  element={
    loggedInUser ? (
      <OrderHistory />
    ) : (
      <div>
        <h2>Please Login First</h2>
        <Link to="/login">
          <button>Go to Login</button>
        </Link>
      </div>
    )
  }
/>

        {/* Protected Checkout Page */}
        <Route
          path="/checkout"
          element={
            loggedInUser ? (

              <Checkout
                cart={cart}
                totalPrice={totalPrice}
                setCart={setCart}
              />

            ) : (

              <div className="login-required">

                <h2>Please Login First</h2>

                <p>
                  You must log in before proceeding to checkout.
                </p>

                <Link to="/login">
                  <button>Go to Login</button>
                </Link>

              </div>

            )
          }
        />

      </Routes>

    </BrowserRouter>
  );
}

export default App;
