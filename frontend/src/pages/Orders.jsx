import React, { useState, useEffect } from "react";
import { orderAPI } from "../services/api";

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await orderAPI.getUserOrders();
      setOrders(response.data.data.orders);
    } catch (error) {
      setError("Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Loading orders...</div>;

  return (
    <div className="orders-page">
      <h2>My Orders</h2>

      {error && <div className="error-message">{error}</div>}

      <div className="orders-list">
        {orders.length === 0 ? (
          <p>No orders found. Create your first order!</p>
        ) : (
          orders.map((order) => (
            <div key={order.orderId} className="order-card">
              <div className="order-header">
                <h3>Order #{order.orderId.slice(-8)}</h3>
                <span className={`status ${order.status}`}>
                  {order.status.toUpperCase()}
                </span>
              </div>

              <div className="order-details">
                <p>
                  <strong>Items:</strong> {order.totalItems}
                </p>
                <p>
                  <strong>Total Price:</strong> ₹{order.totalPrice}
                </p>
                {order.discount > 0 && (
                  <>
                    <p>
                      <strong>Discount:</strong> {order.discount}%
                    </p>
                    <p>
                      <strong>Discount Amount:</strong> ₹{order.discountAmount}
                    </p>
                  </>
                )}
                <p>
                  <strong>Final Price:</strong> ₹{order.finalPrice}
                </p>
                <p>
                  <strong>Order Date:</strong>{" "}
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Orders;
