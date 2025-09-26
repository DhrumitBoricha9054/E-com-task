import React from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Home = () => {
  const { user, isAuthenticated } = useAuth();

  return (
    <div className="home">
      <div className="hero">
        <h1>Welcome to E-Commerce Store</h1>
        <p>Your one-stop shop for amazing products with great deals!</p>

        {!isAuthenticated ? (
          <div className="hero-buttons">
            <Link to="/products" className="btn btn-primary">
              Shop Now
            </Link>
            <Link to="/login" className="btn btn-secondary">
              Login
            </Link>
            <Link to="/register" className="btn btn-outline">
              Register
            </Link>
          </div>
        ) : (
          <div className="hero-buttons">
            <Link to="/products" className="btn btn-primary">
              Shop Now
            </Link>
            <Link to="/orders" className="btn btn-secondary">
              View Orders
            </Link>
          </div>
        )}
      </div>

      <div className="features">
        <div className="feature-card">
          <h3>🛍️ Browse Products</h3>
          <p>
            Discover amazing products from various categories with detailed
            information and customer reviews.
          </p>
          <Link to="/products" className="feature-link">
            Explore Products →
          </Link>
        </div>

        <div className="feature-card">
          <h3>🎟️ Apply Coupons</h3>
          <p>
            Get amazing discounts on your orders with special coupon codes and
            promotional offers.
          </p>
          {isAuthenticated && (
            <Link to="/coupons" className="feature-link">
              Manage Coupons →
            </Link>
          )}
        </div>

        <div className="feature-card">
          <h3>🛒 Easy Checkout</h3>
          <p>
            Seamless shopping experience with secure payment options and fast
            delivery.
          </p>
          {isAuthenticated && (
            <Link to="/cart" className="feature-link">
              View Cart →
            </Link>
          )}
        </div>

        <div className="feature-card">
          <h3>📊 Track Orders</h3>
          <p>
            Monitor your order history, delivery status, and get real-time
            updates on your purchases.
          </p>
          {isAuthenticated && (
            <Link to="/orders" className="feature-link">
              View Orders →
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
