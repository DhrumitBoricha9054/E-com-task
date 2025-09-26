import React, { useState, useEffect } from "react";
import { couponAPI } from "../services/api";

const Coupons = () => {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    code: "",
    discount: "",
  });
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    fetchCoupons();
  }, []);

  const fetchCoupons = async () => {
    try {
      const response = await couponAPI.getUserCoupons();
      setCoupons(response.data.data.coupons);
    } catch (error) {
      setError("Failed to fetch coupons");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError("");

    try {
      await couponAPI.create(formData);
      setFormData({ code: "", discount: "" });
      setShowForm(false);
      fetchCoupons(); // Refresh the list
    } catch (error) {
      setError(error.response?.data?.message || "Failed to create coupon");
    } finally {
      setCreating(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  if (loading) return <div className="loading">Loading coupons...</div>;

  return (
    <div className="coupons-page">
      <div className="page-header">
        <h2>My Coupons</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="btn btn-primary"
        >
          {showForm ? "Cancel" : "Create New Coupon"}
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      {showForm && (
        <div className="coupon-form">
          <h3>Create New Coupon</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="code">Coupon Code:</label>
              <input
                type="text"
                id="code"
                name="code"
                value={formData.code}
                onChange={handleChange}
                placeholder="e.g., SAVE20"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="discount">Discount (%):</label>
              <input
                type="number"
                id="discount"
                name="discount"
                value={formData.discount}
                onChange={handleChange}
                min="1"
                max="100"
                placeholder="e.g., 20"
                required
              />
            </div>

            <button type="submit" disabled={creating}>
              {creating ? "Creating..." : "Create Coupon"}
            </button>
          </form>
        </div>
      )}

      <div className="coupons-list">
        {coupons.length === 0 ? (
          <p>No coupons found. Create your first coupon!</p>
        ) : (
          coupons.map((coupon) => (
            <div key={coupon.id} className="coupon-card">
              <div className="coupon-code">{coupon.code}</div>
              <div className="coupon-details">
                <p>
                  <strong>Discount:</strong> {coupon.discount}%
                </p>
                <p>
                  <strong>Status:</strong>{" "}
                  {coupon.isActive ? "Active" : "Inactive"}
                </p>
                <p>
                  <strong>Used:</strong> {coupon.usedCount}/{coupon.usageLimit}
                </p>
                <p>
                  <strong>Valid:</strong> {coupon.isValid ? "Yes" : "No"}
                </p>
                <p>
                  <strong>Created:</strong>{" "}
                  {new Date(coupon.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Coupons;
