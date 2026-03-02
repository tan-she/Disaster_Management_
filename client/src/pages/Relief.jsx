import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { FiPackage, FiTruck, FiHeart, FiCheck } from 'react-icons/fi';
import './Relief.css';

const Relief = () => {
  const [activeTab, setActiveTab] = useState('donate');
  const [selectedItems, setSelectedItems] = useState({});
  const [isCartOpen, setIsCartOpen] = useState(false);

  // Request Relief State
  const [requestForm, setRequestForm] = useState({
    type: 'Food',
    description: '',
    address: ''
  });
  const [requestLoading, setRequestLoading] = useState(false);
  const [requestMessage, setRequestMessage] = useState(null);

  const navigate = useNavigate();

  const reliefItems = [
    {
      id: 1,
      category: 'Food',
      items: [
        { id: 'food-1', name: 'Rice', unit: 'kg', available: 5000, needed: 2000 },
        { id: 'food-2', name: 'Wheat', unit: 'kg', available: 3000, needed: 1500 },
        { id: 'food-3', name: 'Canned Food', unit: 'cans', available: 10000, needed: 5000 },
        { id: 'food-4', name: 'Dry Fruits', unit: 'kg', available: 500, needed: 300 }
      ]
    },
    {
      id: 2,
      category: 'Water',
      items: [
        { id: 'water-1', name: 'Bottled Water', unit: 'liters', available: 50000, needed: 30000 },
        { id: 'water-2', name: 'Water Purification Tablets', unit: 'packets', available: 2000, needed: 1000 }
      ]
    },
    {
      id: 3,
      category: 'Clothing',
      items: [
        { id: 'cloth-1', name: 'Blankets', unit: 'pieces', available: 2000, needed: 1500 },
        { id: 'cloth-2', name: 'Warm Clothes', unit: 'sets', available: 3000, needed: 2000 },
        { id: 'cloth-3', name: 'Shoes', unit: 'pairs', available: 1500, needed: 1000 }
      ]
    },
    {
      id: 4,
      category: 'Medical Supplies',
      items: [
        { id: 'med-1', name: 'First Aid Kits', unit: 'kits', available: 500, needed: 300 },
        { id: 'med-2', name: 'Medicines', unit: 'boxes', available: 1000, needed: 500 },
        { id: 'med-3', name: 'Sanitizers', unit: 'bottles', available: 2000, needed: 1000 }
      ]
    },
    {
      id: 5,
      category: 'Shelter',
      items: [
        { id: 'shelter-1', name: 'Tents', unit: 'pieces', available: 200, needed: 150 },
        { id: 'shelter-2', name: 'Tarpaulins', unit: 'pieces', available: 500, needed: 300 },
        { id: 'shelter-3', name: 'Sleeping Bags', unit: 'pieces', available: 1000, needed: 600 }
      ]
    },
    {
      id: 6,
      category: 'Other Essentials',
      items: [
        { id: 'other-1', name: 'Flashlights', unit: 'pieces', available: 800, needed: 500 },
        { id: 'other-2', name: 'Batteries', unit: 'packs', available: 2000, needed: 1000 },
        { id: 'other-3', name: 'Cooking Utensils', unit: 'sets', available: 500, needed: 300 }
      ]
    }
  ];

  const handleDonate = (itemId) => {
    setSelectedItems(prev => {
      const newState = { ...prev };
      if (newState[itemId]) {
        delete newState[itemId];
      } else {
        newState[itemId] = 100;
      }
      return newState;
    });
  };

  const updateQuantity = (itemId, delta) => {
    setSelectedItems(prev => {
      const newState = { ...prev };
      const newQty = (newState[itemId] || 0) + delta;

      if (newQty <= 0) {
        delete newState[itemId];
      } else {
        newState[itemId] = newQty;
      }

      // Close cart if empty
      if (Object.keys(newState).length === 0) {
        setIsCartOpen(false);
      }

      return newState;
    });
  };

  const removeItem = (itemId) => {
    setSelectedItems(prev => {
      const newState = { ...prev };
      delete newState[itemId];
      if (Object.keys(newState).length === 0) {
        setIsCartOpen(false);
      }
      return newState;
    });
  };

  const [donationLoading, setDonationLoading] = useState(false);

  const handleRequestChange = (e) => {
    setRequestForm({ ...requestForm, [e.target.name]: e.target.value });
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setRequestLoading(true);
    setRequestMessage(null);

    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      const payload = {
        type: requestForm.type,
        description: requestForm.description,
        location: {
          address: requestForm.address,
          lat: 0, // Mock lat
          lng: 0  // Mock lng
        }
      };

      const res = await axios.post('http://localhost:5001/api/citizen/sos', payload, {
        headers: {
          'x-auth-token': token
        }
      });

      setRequestMessage({ type: 'success', text: 'Relief request submitted successfully! Help is on the way.' });
      setRequestForm({ type: 'Food', description: '', address: '' });
    } catch (err) {
      console.error(err);
      setRequestMessage({ type: 'error', text: 'Failed to submit request. Please try again.' });
    } finally {
      setRequestLoading(false);
    }
  };

  const [donationForm, setDonationForm] = useState({
    name: '',
    email: '',
    phone: '',
    itemId: '',
    quantity: '',
    deliveryMethod: 'pickup'
  });

  const handleFormDonationSubmit = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Please login to donate.");
      navigate('/login');
      return;
    }

    if (!donationForm.itemId || !donationForm.quantity) {
      alert('Please select an item and quantity.');
      return;
    }

    setDonationLoading(true);

    try {
      // Find item details
      let foundItem = null;
      let foundCategory = null;

      for (const cat of reliefItems) {
        const item = cat.items.find(i => i.id == donationForm.itemId || i.id === donationForm.itemId);
        if (item) {
          foundItem = item;
          foundCategory = cat.category;
          break;
        }
      }

      if (!foundItem) {
        alert('Invalid item selected');
        setDonationLoading(false);
        return;
      }

      const itemsToDonate = [{
        itemId: foundItem.id,
        name: foundItem.name,
        category: foundCategory,
        quantity: parseInt(donationForm.quantity),
        unit: foundItem.unit
      }];

      const payload = {
        type: 'items',
        items: itemsToDonate,
        deliveryMethod: donationForm.deliveryMethod,
        message: `Donation from ${donationForm.name || 'Anonymous'}`
      };

      await axios.post('http://localhost:5001/api/donations', payload, {
        headers: { 'x-auth-token': token }
      });

      setDonationForm({
        name: '',
        email: '',
        phone: '',
        itemId: '',
        quantity: '',
        deliveryMethod: 'pickup'
      });
      alert('Donation submitted successfully!');
    } catch (err) {
      console.error(err);
      alert('Failed to submit donation. Please try again.');
    } finally {
      setDonationLoading(false);
    }
  };

  const [moneyDonationForm, setMoneyDonationForm] = useState({
    amount: '',
    message: '',
    paymentMethod: 'UPI'
  });

  const handleMoneyDonation = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Please login to donate.");
      navigate('/login');
      return;
    }

    if (!moneyDonationForm.amount || moneyDonationForm.amount <= 0) {
      alert('Please enter a valid amount.');
      return;
    }

    setDonationLoading(true);

    try {
      const payload = {
        type: 'money',
        amount: parseFloat(moneyDonationForm.amount),
        message: moneyDonationForm.message,
        deliveryMethod: moneyDonationForm.paymentMethod
      };

      await axios.post('http://localhost:5001/api/donations', payload, {
        headers: { 'x-auth-token': token }
      });

      setMoneyDonationForm({
        amount: '',
        message: '',
        paymentMethod: 'UPI'
      });
      alert(`Thank you! ₹${payload.amount} donation successful.`);
    } catch (err) {
      console.error(err);
      alert('Failed to process donation. Please try again.');
    } finally {
      setDonationLoading(false);
    }
  };

  const submitDonation = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Please login to donate.");
      navigate('/login');
      return;
    }

    setDonationLoading(true);

    try {
      const itemsToDonate = [];
      Object.entries(selectedItems).forEach(([id, quantity]) => {
        // Find item and its category
        let foundItem = null;
        let foundCategory = null;

        for (const cat of reliefItems) {
          const item = cat.items.find(i => i.id == id);
          if (item) {
            foundItem = item;
            foundCategory = cat.category;
            break;
          }
        }

        if (foundItem) {
          itemsToDonate.push({
            itemId: foundItem.id,
            name: foundItem.name,
            category: foundCategory,
            quantity: quantity,
            unit: foundItem.unit
          });
        }
      });

      const payload = {
        type: 'items',
        items: itemsToDonate,
        deliveryMethod: 'pickup', // Default to pickup for now
        message: 'Donation via Relief Cart'
      };

      await axios.post('http://localhost:5001/api/donations', payload, {
        headers: { 'x-auth-token': token }
      });

      setSelectedItems({});
      setIsCartOpen(false);
      alert('Donation submitted successfully! Thank you for your generic support.');
    } catch (err) {
      console.error(err);
      alert('Failed to submit donation. Please try again.');
    } finally {
      setDonationLoading(false);
    }
  };

  /* Payment Simulation States */
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState('input'); // input, processing, success
  const [paymentStep, setPaymentStep] = useState(''); // text description of current step
  const [upiId, setUpiId] = useState('');

  const handlePaymentStart = () => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert("Please login to donate.");
      navigate('/login');
      return;
    }

    if (!moneyDonationForm.amount || moneyDonationForm.amount <= 0) {
      alert('Please enter a valid amount.');
      return;
    }

    setShowPaymentModal(true);
    setPaymentStatus('input');
    setUpiId('');
  };

  const simulatePayment = async () => {
    if (!upiId && moneyDonationForm.paymentMethod === 'UPI') {
      alert("Please enter a valid UPI ID");
      return;
    }

    setPaymentStatus('processing');

    // Step 1: Initiating
    setPaymentStep('Initiating secure transaction...');
    await new Promise(r => setTimeout(r, 1500));

    // Step 2: Bank Contact
    setPaymentStep('Contacting your bank...');
    await new Promise(r => setTimeout(r, 2000));

    // Step 3: Deduction
    setPaymentStep(moneyDonationForm.paymentMethod === 'UPI' ? 'Verifying UPI Handle...' : 'Processing Card Details...');
    await new Promise(r => setTimeout(r, 1500));

    // Step 4: Finalizing
    setPaymentStep('Finalizing transfer...');
    await new Promise(r => setTimeout(r, 1000));

    // Actual Backend Call
    await handleMoneyDonationInternal();
  };

  const handleMoneyDonationInternal = async () => {
    const token = localStorage.getItem('token');
    try {
      const payload = {
        type: 'money',
        amount: parseFloat(moneyDonationForm.amount),
        message: moneyDonationForm.message,
        deliveryMethod: moneyDonationForm.paymentMethod
      };

      await axios.post('http://localhost:5001/api/donations', payload, {
        headers: { 'x-auth-token': token }
      });

      setPaymentStatus('success');
      setPaymentStep('Transaction Completed Successfully!');

      // Reset form in background
      setMoneyDonationForm({
        amount: '',
        message: '',
        paymentMethod: 'UPI'
      });
    } catch (err) {
      console.error(err);
      setPaymentStatus('input'); // Go back to input on failure
      alert('Transaction Failed. Please try again.');
    }
  };

  const closePaymentModal = () => {
    setShowPaymentModal(false);
    setPaymentStatus('input');
  };

  return (
    <div className="relief-page">
      {/* ... [Existing Page Header and Relief Tabs] ... */}
      <div className="page-header">
        <div className="container">
          <h1>Relief & Support</h1>
          <p>Donate items to help others or request assistance if you are in need.</p>
        </div>
      </div>

      <div className="container">
        {/* Toggle Tabs */}
        <div className="relief-tabs">
          <button
            className={`relief-tab ${activeTab === 'donate' ? 'active' : ''}`}
            onClick={() => setActiveTab('donate')}
          >
            <FiHeart /> Donate Supplies
          </button>
          <button
            className={`relief-tab ${activeTab === 'request' ? 'active' : ''}`}
            onClick={() => setActiveTab('request')}
          >
            <FiPackage /> Request Relief
          </button>
        </div>

        {activeTab === 'donate' ? (
          <>
            {/* ... [Existing Stats and Item Categories] ... */}
            <div className="donation-stats">
              <div className="stat-card">
                <FiPackage className="stat-icon" />
                <div className="stat-info">
                  <h3>Total Items Donated</h3>
                  <p className="stat-number">45,230</p>
                </div>
              </div>
              <div className="stat-card">
                <FiTruck className="stat-icon" />
                <div className="stat-info">
                  <h3>Active Deliveries</h3>
                  <p className="stat-number">127</p>
                </div>
              </div>
              <div className="stat-card">
                <FiHeart className="stat-icon" />
                <div className="stat-info">
                  <h3>Communities Helped</h3>
                  <p className="stat-number">89</p>
                </div>
              </div>
            </div>

            {reliefItems.map((category) => (
              <section key={category.id} className="relief-category">
                <h2 className="category-title">{category.category}</h2>
                <div className="items-grid">
                  {category.items.map((item) => (
                    <div key={item.id} className="relief-item-card">
                      <div className="item-header">
                        <h3>{item.name}</h3>
                        <span className={`status-badge ${item.available >= item.needed ? 'sufficient' : 'needed'}`}>
                          {item.available >= item.needed ? 'Sufficient' : 'Needed'}
                        </span>
                      </div>
                      <div className="item-stats">
                        <div className="stat-row">
                          <span>Available:</span>
                          <strong>{item.available.toLocaleString()} {item.unit}</strong>
                        </div>
                        <div className="stat-row">
                          <span>Needed:</span>
                          <strong>{item.needed.toLocaleString()} {item.unit}</strong>
                        </div>
                        <div className="progress-bar">
                          <div
                            className="progress-fill"
                            style={{
                              width: `${Math.min((item.available / item.needed) * 100, 100)}%`,
                              backgroundColor: item.available >= item.needed ? 'var(--green)' : 'var(--orange)'
                            }}
                          ></div>
                        </div>
                      </div>
                      <button
                        className={`donate-item-btn ${selectedItems[item.id] ? 'selected' : ''}`}
                        onClick={() => handleDonate(item.id, category.category)}
                      >
                        {selectedItems[item.id] ? (
                          <>
                            <FiCheck /> Selected
                          </>
                        ) : (
                          <>
                            <FiHeart /> Donate
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            ))}

            <div className="donation-forms-container">
              {/* Item Donation Form */}
              <section className="donation-form-section">
                <h2>Donate Items</h2>
                <div className="donation-form">
                  <div className="form-group">
                    <label>Name</label>
                    <input
                      type="text"
                      placeholder="Your name"
                      name="name"
                      value={donationForm.name}
                      onChange={(e) => setDonationForm({ ...donationForm, name: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      placeholder="your.email@example.com"
                      name="email"
                      value={donationForm.email}
                      onChange={(e) => setDonationForm({ ...donationForm, email: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input
                      type="tel"
                      placeholder="+1 234 567 8900"
                      name="phone"
                      value={donationForm.phone}
                      onChange={(e) => setDonationForm({ ...donationForm, phone: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Donation Item</label>
                    <select
                      name="itemId"
                      value={donationForm.itemId}
                      onChange={(e) => setDonationForm({ ...donationForm, itemId: e.target.value })}
                    >
                      <option value="">Select item to donate</option>
                      {reliefItems.flatMap(cat =>
                        cat.items.map(item => (
                          <option key={item.id} value={item.id}>
                            {item.name} ({cat.category})
                          </option>
                        ))
                      )}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Quantity</label>
                    <input
                      type="number"
                      placeholder="Enter quantity"
                      name="quantity"
                      value={donationForm.quantity}
                      onChange={(e) => setDonationForm({ ...donationForm, quantity: e.target.value })}
                    />
                  </div>
                  <div className="form-group">
                    <label>Delivery Method</label>
                    <select
                      name="deliveryMethod"
                      value={donationForm.deliveryMethod}
                      onChange={(e) => setDonationForm({ ...donationForm, deliveryMethod: e.target.value })}
                    >
                      <option value="pickup">Pick up from my location</option>
                      <option value="dropoff">I will deliver</option>
                    </select>
                  </div>
                  <button
                    className="btn btn-primary submit-donation"
                    onClick={handleFormDonationSubmit}
                    disabled={donationLoading}
                  >
                    {donationLoading ? 'Submitting...' : 'Donate Items'}
                  </button>
                </div>
              </section>

              {/* Money Donation Form */}
              <section className="donation-form-section money-donation">
                <h2>Donate Money</h2>
                <div className="donation-form">
                  <div className="form-group">
                    <label>Amount (₹)</label>
                    <input
                      type="number"
                      placeholder="Enter amount"
                      value={moneyDonationForm.amount}
                      onChange={(e) => setMoneyDonationForm({ ...moneyDonationForm, amount: e.target.value })}
                    />
                  </div>
                  <div className="quick-amounts">
                    {[500, 1000, 2000, 5000].map(amt => (
                      <button
                        key={amt}
                        className={`amt-btn ${parseInt(moneyDonationForm.amount) === amt ? 'active' : ''}`}
                        onClick={() => setMoneyDonationForm({ ...moneyDonationForm, amount: amt })}
                      >
                        ₹{amt}
                      </button>
                    ))}
                  </div>
                  <div className="form-group">
                    <label>Payment Method</label>
                    <select
                      value={moneyDonationForm.paymentMethod}
                      onChange={(e) => setMoneyDonationForm({ ...moneyDonationForm, paymentMethod: e.target.value })}
                    >
                      <option value="UPI">UPI</option>
                      <option value="Credit Card">Credit Card</option>
                      <option value="Net Banking">Net Banking</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Message (Optional)</label>
                    <textarea
                      placeholder="Leave a message of support..."
                      rows="3"
                      value={moneyDonationForm.message}
                      onChange={(e) => setMoneyDonationForm({ ...moneyDonationForm, message: e.target.value })}
                    ></textarea>
                  </div>
                  <button
                    className="btn btn-primary submit-donation"
                    onClick={handlePaymentStart}
                    disabled={donationLoading}
                    style={{ background: '#16a34a' }}
                  >
                    Proceed to Pay ₹{moneyDonationForm.amount || '0'}
                  </button>
                </div>
              </section>
            </div>
          </>
        ) : (
          /* ... [Request Relief Existing Code] ... */
          <div className="request-relief-section">
            <div className="form-card">
              <h2><FiPackage /> Request Relief Materials</h2>
              <p>If you are in an affected area and need immediate supplies, please fill out this form.</p>
              {requestMessage && (
                <div className={`message-banner ${requestMessage.type}`}>
                  {requestMessage.text}
                </div>
              )}
              <form onSubmit={handleRequestSubmit}>
                <div className="form-group">
                  <label>Assistance Type</label>
                  <select
                    name="type"
                    value={requestForm.type}
                    onChange={handleRequestChange}
                    required
                  >
                    <option value="Food">Food & Water</option>
                    <option value="Medical">Medical Supplies</option>
                    <option value="Shelter">Shelter aka Tents</option>
                    <option value="Clothes">Clothing & Blankets</option>
                    <option value="Evacuation">Evacuation Assistance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Current Location (Address/Landmark)</label>
                  <input
                    type="text"
                    name="address"
                    value={requestForm.address}
                    onChange={handleRequestChange}
                    placeholder="e.g., Near Green Park School, Sector 4"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Description of Needs</label>
                  <textarea
                    name="description"
                    value={requestForm.description}
                    onChange={handleRequestChange}
                    placeholder="Describe what you need in detail (e.g., food for 4 people, baby formula, insulin)..."
                    rows="4"
                    required
                  ></textarea>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-block"
                  disabled={requestLoading}
                >
                  {requestLoading ? 'Submitting...' : 'Submit Request'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* ... [Cart Code] ... */}
        {activeTab === 'donate' && Object.keys(selectedItems).length > 0 && (
          <div className="cart-box" onClick={() => setIsCartOpen(true)}>
            <div className="cart-icon-container">
              <FiPackage className="cart-icon-small" />
              <span className="cart-count">
                {Object.keys(selectedItems).length}
              </span>
            </div>
            <div className="cart-text">
              <span className="cart-label">Items Selected</span>
              <span className="cart-sublabel">Proceed to donate</span>
            </div>
          </div>
        )}

        {/* ... [Cart Drawer] ... */}
        {isCartOpen && (
          <>
            <div className="cart-drawer-overlay" onClick={() => setIsCartOpen(false)}></div>
            <div className="cart-drawer">
              {/* ... [Cart Drawer Content] ... */}
              <div className="cart-header">
                <h2>Your Donation Cart</h2>
                <button className="close-cart" onClick={() => setIsCartOpen(false)}>&times;</button>
              </div>

              <div className="cart-items">
                {Object.entries(selectedItems).map(([id, quantity]) => {
                  const item = reliefItems.flatMap(cat => cat.items).find(i => i.id === +id || i.id === id);
                  if (!item) return null;

                  return (
                    <div key={id} className="cart-item">
                      <div className="cart-item-details">
                        <h4>{item.name}</h4>
                        <p>{quantity} {item.unit}</p>
                      </div>
                      <div className="cart-item-controls">
                        <button
                          className="qty-btn"
                          onClick={() => updateQuantity(id, -100)}
                        >
                          -
                        </button>
                        <span className="qty-display">{quantity}</span>
                        <button
                          className="qty-btn"
                          onClick={() => updateQuantity(id, 100)}
                        >
                          +
                        </button>
                        <button
                          className="remove-btn"
                          onClick={() => removeItem(id)}
                        >
                          &times;
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="cart-footer">
                <div className="cart-total">
                  <span>Total Items:</span>
                  <strong>{Object.values(selectedItems).reduce((a, b) => a + b, 0)}</strong>
                </div>
                <button
                  className="btn btn-primary checkout-btn"
                  onClick={submitDonation}
                  disabled={donationLoading}
                >
                  {donationLoading ? 'Processing...' : 'Proceed to Donate'}
                </button>
              </div>
            </div>
          </>
        )}

        {/* Payment Simulation Modal */}
        {showPaymentModal && (
          <>
            <div className="payment-modal-overlay"></div>
            <div className="payment-modal">
              <div className="payment-modal-header">
                <h3>Secure Payment</h3>
                <button className="close-payment" onClick={closePaymentModal}>&times;</button>
              </div>

              <div className="payment-modal-body">
                {paymentStatus === 'input' && (
                  <div className="payment-input-stage">
                    <div className="amount-display-large">
                      <span>Total Amount</span>
                      <h1>₹{moneyDonationForm.amount}</h1>
                    </div>

                    {moneyDonationForm.paymentMethod === 'UPI' ? (
                      <div className="upi-section">
                        <div className="qr-placeholder">
                          <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=disasterrelief@upi&pn=DisasterRelief&am=100" alt="UPI QR" />
                          <p>Scan to Pay</p>
                        </div>
                        <div className="divider"><span>OR</span></div>
                        <div className="form-group">
                          <label>Enter UPI ID</label>
                          <input
                            type="text"
                            placeholder="username@bank"
                            value={upiId}
                            onChange={(e) => setUpiId(e.target.value)}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="card-placeholder">
                        <p>Simulating Card Payment Gateway...</p>
                      </div>
                    )}

                    <button className="btn-pay-now" onClick={simulatePayment}>
                      Verify & Pay ₹{moneyDonationForm.amount}
                    </button>
                  </div>
                )}

                {paymentStatus === 'processing' && (
                  <div className="payment-processing-stage">
                    <div className="spinner-large"></div>
                    <h4>Processing Transaction</h4>
                    <p className="step-text">{paymentStep}</p>
                    <p className="warning-text">Please do not close this window</p>
                  </div>
                )}

                {paymentStatus === 'success' && (
                  <div className="payment-success-stage">
                    <div className="success-icon-large">
                      <FiCheck />
                    </div>
                    <h2>Payment Successful!</h2>
                    <p>Transaction ID: TXN-{Date.now()}</p>
                    <p className="thank-you-msg">Thank you for your generous contribution of ₹{moneyDonationForm.amount}.</p>
                    <button className="btn-done" onClick={closePaymentModal}>Done</button>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default Relief;




