import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { orderAPI, couponAPI } from "../services/api";

const CreateOrder = () => {
  const [products, setProducts] = useState([
    { productId: "", productName: "", quantity: 1, price: 0 },
  ]);
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [shippingAddress, setShippingAddress] = useState({
    street: "",
    city: "",
    state: "",
    zipCode: "",
    country: "India",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const addProduct = () => {
    setProducts([
      ...products,
      { productId: "", productName: "", quantity: 1, price: 0 },
    ]);
  };

  const removeProduct = (index) => {
    if (products.length > 1) {
      setProducts(products.filter((_, i) => i !== index));
    }
  };

  const updateProduct = (index, field, value) => {
    const updatedProducts = [...products];
    updatedProducts[index][field] = value;
    setProducts(updatedProducts);
  };

  const calculateTotal = () => {
    return products.reduce((total, product) => {
      return total + product.quantity * product.price;
    }, 0);
  };

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;

    try {
      const total = calculateTotal();
      const response = await couponAPI.apply({
        code: couponCode.trim(),
        totalPrice: total,
      });
      setAppliedCoupon(response.data.data);
      setError("");
    } catch (error) {
      setError(error.response?.data?.message || "Failed to apply coupon");
      setAppliedCoupon(null);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validate products
    const validProducts = products.filter(
      (p) => p.productId && p.productName && p.quantity > 0 && p.price > 0
    );

    if (validProducts.length === 0) {
      setError("Please add at least one valid product");
      setLoading(false);
      return;
    }

    try {
      const orderData = {
        products: validProducts,
        couponCode: appliedCoupon ? couponCode.trim() : undefined,
        shippingAddress,
        paymentMethod: "cod",
      };

      await orderAPI.create(orderData);
      navigate("/orders");
    } catch (error) {
      setError(error.response?.data?.message || "Failed to create order");
    } finally {
      setLoading(false);
    }
  };

  const total = calculateTotal();
  const finalAmount = appliedCoupon ? appliedCoupon.finalPrice : total;

  return (
    <div className="create-order-page">
      <h2>Create New Order</h2>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="products-section">
          <h3>Products</h3>
          {products.map((product, index) => (
            <div key={index} className="product-form">
              <div className="form-row">
                <div className="form-group">
                  <label>Product ID:</label>
                  <input
                    type="text"
                    value={product.productId}
                    onChange={(e) =>
                      updateProduct(index, "productId", e.target.value)
                    }
                    placeholder="e.g., PROD001"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Product Name:</label>
                  <input
                    type="text"
                    value={product.productName}
                    onChange={(e) =>
                      updateProduct(index, "productName", e.target.value)
                    }
                    placeholder="e.g., iPhone 15"
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Quantity:</label>
                  <input
                    type="number"
                    value={product.quantity}
                    onChange={(e) =>
                      updateProduct(index, "quantity", parseInt(e.target.value))
                    }
                    min="1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Price (₹):</label>
                  <input
                    type="number"
                    value={product.price}
                    onChange={(e) =>
                      updateProduct(index, "price", parseFloat(e.target.value))
                    }
                    min="0"
                    step="0.01"
                    required
                  />
                </div>
              </div>

              <div className="product-actions">
                <span className="product-total">
                  Total: ₹{(product.quantity * product.price).toFixed(2)}
                </span>
                {products.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeProduct(index)}
                    className="btn btn-danger"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addProduct}
            className="btn btn-secondary"
          >
            Add Another Product
          </button>
        </div>

        <div className="coupon-section">
          <h3>Apply Coupon</h3>
          <div className="coupon-form">
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              placeholder="Enter coupon code"
            />
            <button type="button" onClick={applyCoupon}>
              Apply
            </button>
          </div>

          {appliedCoupon && (
            <div className="coupon-applied">
              <p>✅ Coupon "{appliedCoupon.coupon.code}" applied!</p>
              <p>
                Discount: {appliedCoupon.coupon.discount}% (₹
                {appliedCoupon.discountAmount})
              </p>
            </div>
          )}
        </div>

        <div className="shipping-section">
          <h3>Shipping Address</h3>
          <div className="form-group">
            <label>Street:</label>
            <input
              type="text"
              value={shippingAddress.street}
              onChange={(e) =>
                setShippingAddress({
                  ...shippingAddress,
                  street: e.target.value,
                })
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
                  setShippingAddress({
                    ...shippingAddress,
                    city: e.target.value,
                  })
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
                  setShippingAddress({
                    ...shippingAddress,
                    state: e.target.value,
                  })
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
                  setShippingAddress({
                    ...shippingAddress,
                    zipCode: e.target.value,
                  })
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
                  setShippingAddress({
                    ...shippingAddress,
                    country: e.target.value,
                  })
                }
                required
              />
            </div>
          </div>
        </div>

        <div className="order-summary">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal:</span>
            <span>₹{total.toFixed(2)}</span>
          </div>
          {appliedCoupon && (
            <>
              <div className="summary-row">
                <span>Discount ({appliedCoupon.coupon.discount}%):</span>
                <span>-₹{appliedCoupon.discountAmount.toFixed(2)}</span>
              </div>
              <div className="summary-row total">
                <span>Final Total:</span>
                <span>₹{finalAmount.toFixed(2)}</span>
              </div>
            </>
          )}
          {!appliedCoupon && (
            <div className="summary-row total">
              <span>Total:</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          )}
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary">
          {loading ? "Creating Order..." : "Create Order"}
        </button>
      </form>
    </div>
  );
};

export default CreateOrder;
