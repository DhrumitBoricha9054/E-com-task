import React from "react";
import { Link, useLocation } from "react-router-dom";

const OrderSuccess = () => {
  const location = useLocation();
  const { order, orderNumber } = location.state || {};

  const formatPrice = (price) => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
    }).format(price);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (!order) {
    return (
      <div className="order-success-page">
        <div className="success-container">
          <div className="success-icon">❌</div>
          <h2>Order Not Found</h2>
          <p>We couldn't find your order information.</p>
          <Link to="/" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="order-success-page">
      <div className="success-container">
        <div className="success-icon">✅</div>
        <h2>Order Confirmed!</h2>
        <p className="success-message">
          Thank you for your order. We've received your order and will start
          processing it soon.
        </p>

        <div className="order-details-card">
          <div className="order-header">
            <h3>Order Details</h3>
            <div className="order-number">Order #{order.id || orderNumber}</div>
          </div>

          <div className="order-info">
            <div className="info-row">
              <span className="label">Order Date:</span>
              <span className="value">
                {formatDate(order.createdAt || new Date())}
              </span>
            </div>

            <div className="info-row">
              <span className="label">Status:</span>
              <span className="value status pending">
                {order.status || "Pending"}
              </span>
            </div>

            <div className="info-row">
              <span className="label">Payment Method:</span>
              <span className="value">
                {order.paymentMethod === "cod" && "Cash on Delivery"}
                {order.paymentMethod === "card" && "Credit/Debit Card"}
                {order.paymentMethod === "upi" && "UPI"}
              </span>
            </div>
          </div>

          <div className="ordered-items">
            <h4>Ordered Items</h4>
            {order.products &&
              order.products.map((product, index) => (
                <div key={index} className="ordered-item">
                  <div className="item-details">
                    <span className="item-name">{product.productName}</span>
                    <span className="item-quantity">
                      Qty: {product.quantity}
                    </span>
                  </div>
                  <div className="item-price">
                    {formatPrice(product.price * product.quantity)}
                  </div>
                </div>
              ))}
          </div>

          <div className="order-totals">
            {order.couponCode && (
              <div className="total-row discount">
                <span>Discount (Coupon: {order.couponCode}):</span>
                <span>-{formatPrice(order.discountAmount || 0)}</span>
              </div>
            )}

            <div className="total-row final-total">
              <span>Total Amount:</span>
              <span>{formatPrice(order.totalAmount)}</span>
            </div>
          </div>

          <div className="shipping-address">
            <h4>Shipping Address</h4>
            <div className="address-details">
              <p>{order.shippingAddress?.street}</p>
              <p>
                {order.shippingAddress?.city}, {order.shippingAddress?.state}{" "}
                {order.shippingAddress?.zipCode}
              </p>
              <p>{order.shippingAddress?.country}</p>
            </div>
          </div>
        </div>

        <div className="next-steps">
          <h4>What's Next?</h4>
          <ul>
            <li>You'll receive an email confirmation shortly</li>
            <li>We'll notify you when your order is shipped</li>
            <li>Expected delivery: 3-5 business days</li>
          </ul>
        </div>

        <div className="action-buttons">
          <Link to="/orders" className="btn btn-secondary">
            View All Orders
          </Link>
          <Link to="/products" className="btn btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess;
