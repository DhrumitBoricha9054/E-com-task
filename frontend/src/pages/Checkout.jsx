import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { orderAPI } from "../services/api";
import { useAuth } from "../context/AuthContext";

const Checkout = () => {
  const {
    cartItems,
    appliedCoupon,
    getCartTotal,
    getFinalTotal,
    getDiscountAmount,
    clearCart,
  } = useCart();

  const { user } = useAuth();
  const navigate = useNavigate();

  const [shippingAddress, setShippingAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "India",
  });

  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(price * 83);
  };

  const handleAddressChange = (field, value) => {
    setShippingAddress((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      // Prepare order data
      const orderData = {
        products: cartItems.map((item) => ({
          productId: item.id.toString(),
          productName: item.title,
          quantity: item.quantity,
          price: item.price * 83, // Convert to INR
        })),
        shippingAddress,
        paymentMethod,
      };

      // Add coupon if applied
      if (appliedCoupon) {
        orderData.couponCode = appliedCoupon.coupon.code;
      }

      // Create order
      const response = await orderAPI.create(orderData);

      // Clear cart and redirect
      clearCart();
      navigate("/order-success", {
        state: {
          order: response.data.data.order,
          orderNumber: response.data.data.order.id,
        },
      });
    } catch (error) {
      setError(error.response?.data?.message || "Failed to create order");
    } finally {
      setLoading(false);
    }
  };

  const subtotal = getCartTotal();
  const discountAmount = getDiscountAmount();
  const finalTotal = getFinalTotal();

  // Handle empty cart redirect in useEffect to avoid setState during render
  useEffect(() => {
    if (cartItems.length === 0) {
      navigate("/cart");
    }
  }, [cartItems.length, navigate]);

  // Don't render if cart is empty (navigation will handle redirect)
  if (cartItems.length === 0) {
    return null;
  }

  return (
    <div className="checkout-page">
      <h2>Checkout</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="checkout-content">
        <div className="checkout-form">
          <form onSubmit={handleSubmit}>
            <div className="section">
              <h3>Customer Information</h3>
              <div className="customer-info">
                <p>
                  <strong>Name:</strong> {user?.name}
                </p>
                <p>
                  <strong>Email:</strong> {user?.email}
                </p>
              </div>
            </div>

            <div className="section">
              <h3>Shipping Address</h3>
              <div className="form-group">
                <label>Street Address:</label>
                <input
                  type="text"
                  value={shippingAddress.street}
                  onChange={(e) =>
                    handleAddressChange("street", e.target.value)
                  }
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>City:</label>
                  <input
                    type="text"
                    value={shippingAddress.city}
                    onChange={(e) =>
                      handleAddressChange("city", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>State:</label>
                  <input
                    type="text"
                    value={shippingAddress.state}
                    onChange={(e) =>
                      handleAddressChange("state", e.target.value)
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>ZIP Code:</label>
                  <input
                    type="text"
                    value={shippingAddress.zipCode}
                    onChange={(e) =>
                      handleAddressChange("zipCode", e.target.value)
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Country:</label>
                  <input
                    type="text"
                    value={shippingAddress.country}
                    onChange={(e) =>
                      handleAddressChange("country", e.target.value)
                    }
                    required
                  />
                </div>
              </div>
            </div>

            <div className="section">
              <h3>Payment Method</h3>
              <div className="payment-options">
                <label>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="cod"
                    checked={paymentMethod === "cod"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  Cash on Delivery
                </label>

                <label>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="card"
                    checked={paymentMethod === "card"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  Credit/Debit Card
                </label>

                <label>
                  <input
                    type="radio"
                    name="paymentMethod"
                    value="upi"
                    checked={paymentMethod === "upi"}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  UPI
                </label>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn btn-primary place-order-btn"
            >
              {loading ? "Placing Order..." : "Place Order"}
            </button>
          </form>
        </div>

        <div className="order-summary-sidebar">
          <div className="order-summary">
            <h3>Order Summary</h3>

            <div className="order-items">
              {cartItems.map((item) => (
                <div key={item.id} className="order-item">
                  <div className="item-image">
                    <img src={item.image} alt={item.title} />
                  </div>
                  <div className="item-info">
                    <h4>{item.title}</h4>
                    <p>Qty: {item.quantity}</p>
                    <p>{formatPrice(item.price * item.quantity)}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="summary-totals">
              <div className="summary-row">
                <span>Subtotal:</span>
                <span>{formatPrice(subtotal)}</span>
              </div>

              {appliedCoupon && (
                <div className="summary-row discount">
                  <span>Discount ({appliedCoupon.coupon.discount}%):</span>
                  <span>-{formatPrice(discountAmount)}</span>
                </div>
              )}

              <div className="summary-row total">
                <span>Total:</span>
                <span>{formatPrice(finalTotal)}</span>
              </div>

              {appliedCoupon && (
                <div className="coupon-applied">
                  <small>✅ Coupon "{appliedCoupon.coupon.code}" applied</small>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
