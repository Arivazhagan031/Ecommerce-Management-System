
import { useState } from 'react';

function Login({ setLoggedInUser }) {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        'http://https://ecommerce-backend-99ke.onrender.com/api/users/login',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            email,
            password
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.message || 'Login failed');
        return;
      }

      localStorage.setItem(
  'loggedInUser',
  JSON.stringify(data.user)
);
setLoggedInUser(data.user);

alert('Welcome ' + data.user.name + '! Login successful.');

      setEmail('');
      setPassword('');

    } catch (error) {
      console.error('Login error:', error);
      alert('Cannot connect to the server!');
    }
  };

  return (
    <div className="login-container">

      <div className="login-box">

        <h2>Customer Login</h2>

        <form onSubmit={handleLogin}>

          <label>Email Address</label>

          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>

          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit">
            Login
          </button>

        </form>

        <p>
          Don't have an account? <a href="#register">Create Account</a>
        </p>

      </div>

    </div>
  );
}

export default Login;
