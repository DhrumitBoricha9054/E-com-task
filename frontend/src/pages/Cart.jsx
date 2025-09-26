import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { couponAPI } from "../services/api";

const Cart = () => {
  const {
    cartItems,
    appliedCoupon,
    setAppliedCoupon,
    updateQuantity,
    removeFromCart,
    getCartTotal,
    getFinalTotal,
    getDiscountAmount,
  } = useCart();

  const [couponCode, setCouponCode] = useState("");
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(price * 83); // Convert USD to INR
  };

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) {
      setCouponError("Please enter a coupon code");
      return;
    }

    setCouponLoading(true);
    setCouponError("");

    try {
      const totalPrice = getCartTotal() * 83; // Convert to INR
      const response = await couponAPI.apply({
        code: couponCode.trim(),
        totalPrice: totalPrice,
      });

      setAppliedCoupon(response.data.data);
      setCouponCode("");
    } catch (error) {
      setCouponError(error.response?.data?.message || "Failed to apply coupon");
      setAppliedCoupon(null);
    } finally {
      setCouponLoading(false);
    }
  };

  const handleRemoveCoupon = () => {
    setAppliedCoupon(null);
    setCouponCode("");
    setCouponError("");
  };

  const subtotal = getCartTotal();
  const subtotalINR = subtotal * 83;
  const discountAmount = getDiscountAmount() * 83;
  const finalTotal = getFinalTotal() * 83;

  if (cartItems.length === 0) {
    return (
      <div className="cart-page">
        <h2>Shopping Cart</h2>
        <div className="empty-cart">
          <p>Your cart is empty</p>
          <Link to="/products" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="page-header">
        <h2>Shopping Cart</h2>
        <Link to="/products" className="btn btn-secondary">
          Continue Shopping
        </Link>
      </div>

      <div className="cart-content">
        <div className="cart-items">
          {cartItems.map((item) => (
            <div key={item.id} className="cart-item">
              <div className="item-image">
                <img src={item.image} alt={item.title} />
              </div>

              <div className="item-details">
                <h3 className="item-title">{item.title}</h3>
                <p className="item-category">{item.category}</p>
                <div className="item-price">{formatPrice(item.price)}</div>
              </div>

              <div className="item-quantity">
                <label>Quantity:</label>
                <div className="quantity-controls">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    disabled={item.quantity <= 1}
                  >
                    -
                  </button>
                  <span>{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="item-total">
                {formatPrice(item.price * item.quantity)}
              </div>

              <div className="item-actions">
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="btn btn-danger"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="cart-sidebar">
          <div className="cart-summary">
            <h3>Order Summary</h3>

            <div className="summary-row">
              <span>Subtotal:</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            {appliedCoupon && (
              <>
                <div className="summary-row discount">
                  <span>
                    Discount ({appliedCoupon.coupon.discount}%):
                    <button
                      onClick={handleRemoveCoupon}
                      className="remove-coupon-btn"
                      title="Remove coupon"
                    >
                      ✕
                    </button>
                  </span>
                  <span>-{formatPrice(discountAmount / 83)}</span>
                </div>
                <div className="applied-coupon-info">
                  <small>✅ Coupon "{appliedCoupon.coupon.code}" applied</small>
                </div>
              </>
            )}

            <div className="summary-row total">
              <span>Total:</span>
              <span>{formatPrice(finalTotal / 83)}</span>
            </div>

            <div className="coupon-section">
              <h4>Have a Coupon?</h4>
              {couponError && (
                <div className="error-message small">{couponError}</div>
              )}

              {!appliedCoupon && (
                <div className="coupon-form">
                  <input
                    type="text"
                    value={couponCode}
                    onChange={(e) =>
                      setCouponCode(e.target.value.toUpperCase())
                    }
                    placeholder="Enter coupon code"
                    disabled={couponLoading}
                  />
                  <button
                    onClick={handleApplyCoupon}
                    disabled={couponLoading || !couponCode.trim()}
                    className="btn btn-secondary"
                  >
                    {couponLoading ? "Applying..." : "Apply"}
                  </button>
                </div>
              )}
            </div>

            <Link to="/checkout" className="btn btn-primary checkout-btn">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
