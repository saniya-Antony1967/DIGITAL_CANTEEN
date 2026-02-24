import React, { useState, useEffect } from "react";

const PaymentPage = ({ orderNumber, total, cart, onPaymentComplete, onBack }) => {
  const [paymentMethod, setPaymentMethod] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [razorpayLoaded, setRazorpayLoaded] = useState(false);

  // Load Razorpay script
  useEffect(() => {
    const checkRazorpay = () => {
      if (typeof window.Razorpay !== "undefined") {
        console.log("✅ Razorpay SDK loaded successfully");
        setRazorpayLoaded(true);
      } else {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        script.async = true;
        script.onload = () => {
          console.log("✅ Razorpay script loaded dynamically");
          setRazorpayLoaded(true);
        };
        script.onerror = () => {
          console.error("❌ Failed to load Razorpay script");
          alert("Failed to load payment gateway.");
        };
        document.body.appendChild(script);
      }
    };

    checkRazorpay();
  }, []);

  const toNumber = (value) => {
    if (value === null || value === undefined) return 0;
    if (typeof value === "number") return value;
    const parsed = parseFloat(value);
    return isNaN(parsed) ? 0 : parsed;
  };

  const subtotal = cart.reduce((sum, item) => {
    return sum + toNumber(item.price) * toNumber(item.qty);
  }, 0);

  const finalTotal = subtotal;

  // ==============================
  // ONLINE PAYMENT HANDLER
  // ==============================
  const handleOnlinePayment = async () => {
    if (!razorpayLoaded) {
      alert("⚠️ Payment gateway is still loading. Please wait.");
      return;
    }

    setIsProcessing(true);

    try {
      const customerName = localStorage.getItem("userName") || "Guest";
      const customerEmail = localStorage.getItem("userEmail") || "guest@example.com";

      const orderPayload = {
        order_number: orderNumber,
        customer_name: customerName,
        customer_email: customerEmail,
        payment_method: "online",
        subtotal: subtotal.toFixed(2),
      
        total_amount: finalTotal.toFixed(2),
        items: cart.map((item) => ({
          id: item.id,
          qty: toNumber(item.qty),
          price: toNumber(item.price).toFixed(2),
        })),
      };

      console.log("📦 Order Payload:", orderPayload);

      const response = await fetch("http://localhost:8000/api/orders/create/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const data = await response.json();
      console.log("📥 Backend Response:", data);

      if (!response.ok) {
        throw new Error(data.error || "Failed to create order");
      }

      if (!data.razorpay_order_id) {
        throw new Error("Razorpay order ID not received");
      }

      console.log("💳 Opening Razorpay with order ID:", data.razorpay_order_id);

      const options = {
        key: "rzp_test_SDvGtee5SSxRW3",
        amount: Math.round(finalTotal * 100),
        currency: "INR",
        name: "Urban Feast",
        description: `Order #${orderNumber}`,
        order_id: data.razorpay_order_id,

        handler: async function (razorpayResponse) {
          console.log("✅ Payment successful:", razorpayResponse);

          try {
            const verifyResponse = await fetch("http://localhost:8000/api/payment/verify/", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_payment_id: razorpayResponse.razorpay_payment_id,
                razorpay_order_id: razorpayResponse.razorpay_order_id,
                razorpay_signature: razorpayResponse.razorpay_signature,
                order_number: orderNumber,
              }),
            });

            const verifyData = await verifyResponse.json();
            console.log("📥 Verify API response:", verifyData);

            if (verifyResponse.ok && verifyData.success === true) {
              alert("🎉 Payment verified successfully!");
             
              onPaymentComplete("online", orderNumber, finalTotal, cart);
            } else {
              alert("⚠️ Payment received but verification failed. Contact support.");
            }
          } catch (error) {
            console.error("❌ Verification error:", error);
            alert("⚠️ Payment received but verification failed. Contact support.");
          } finally {
            setIsProcessing(false);
          }
        },

        prefill: {
          name: customerName,
          email: customerEmail,
          contact: "",
        },

        theme: {
          color: "#667eea",
        },

        modal: {
          ondismiss: function () {
            console.log("⚠️ Payment cancelled");
            setIsProcessing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);

      rzp.on("payment.failed", function (response) {
        console.error("❌ Payment failed:", response.error);
        setIsProcessing(false);
        alert("❌ Payment failed: " + (response.error.description || "Please try again"));
      });

      rzp.open();
    } catch (error) {
      console.error("❌ Error:", error);
      setIsProcessing(false);
      alert("❌ Error: " + error.message);
    }
  };

  // ==============================
  // COUNTER PAYMENT HANDLER
  // ==============================
  const handleCounterPayment = async () => {
    if (!window.confirm(`Confirm counter payment of ₹${finalTotal.toFixed(2)}?`)) {
      return;
    }

    setIsProcessing(true);

    try {
      const customerName = localStorage.getItem("userName") || "Guest";
      const customerEmail = localStorage.getItem("userEmail") || "guest@example.com";

      const orderPayload = {
        order_number: orderNumber,
        customer_name: customerName,
        customer_email: customerEmail,
        payment_method: "counter",
        subtotal: subtotal.toFixed(2),
        discount: "0.00",
        total_amount: finalTotal.toFixed(2),
        items: cart.map((item) => ({
          id: item.id,
          qty: toNumber(item.qty),
          price: toNumber(item.price).toFixed(2),
        })),
      };

      const response = await fetch("http://localhost:8000/api/orders/create/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderPayload),
      });

      const data = await response.json();

      if (response.ok) {
        setIsProcessing(false);
        alert("✅ Order confirmed! Pay ₹" + finalTotal.toFixed(2) + " at the counter.");
        onPaymentComplete("counter", orderNumber, finalTotal, cart);
      } else {
        throw new Error(data.error || "Failed to create order");
      }
    } catch (error) {
      console.error("❌ Error:", error);
      setIsProcessing(false);
      alert("❌ Error: " + error.message);
    }
  };

  const handlePayNow = () => {
    if (!paymentMethod) {
      alert("⚠️ Please select a payment method");
      return;
    }

    if (paymentMethod === "online") {
      handleOnlinePayment();
    } else {
      handleCounterPayment();
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;600;700&display=swap');
        @keyframes slideInUp {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.05); }
        }
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .payment-container {
          min-height: 100vh;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          font-family: 'Poppins', sans-serif;
          position: relative;
          overflow: hidden;
        }
        .payment-container::before {
          content: '';
          position: absolute;
          width: 500px;
          height: 500px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 50%;
          top: -250px;
          right: -250px;
          animation: pulse 4s ease-in-out infinite;
        }
        .payment-container::after {
          content: '';
          position: absolute;
          width: 400px;
          height: 400px;
          background: rgba(255, 255, 255, 0.1);
          border-radius: 50%;
          bottom: -200px;
          left: -200px;
          animation: pulse 6s ease-in-out infinite;
        }
        .payment-card {
          background: white;
          border-radius: 25px;
          padding: 40px;
          width: 100%;
          max-width: 500px;
          box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
          animation: slideInUp 0.5s ease-out;
          position: relative;
          z-index: 1;
        }
        .payment-header {
          text-align: center;
          margin-bottom: 30px;
        }
        .payment-title {
          font-size: 2rem;
          font-weight: 700;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          margin-bottom: 5px;
        }
        .order-number {
          color: #666;
          font-size: 0.9rem;
        }
        .items-section {
          background: #f8f9ff;
          border-radius: 15px;
          padding: 20px;
          margin-bottom: 25px;
          max-height: 200px;
          overflow-y: auto;
        }
        .item-row {
          display: flex;
          justify-content: space-between;
          padding: 10px 0;
          border-bottom: 1px solid #e0e0e0;
        }
        .item-row:last-child {
          border-bottom: none;
        }
        .price-summary {
          background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
          border-radius: 15px;
          padding: 20px;
          margin-bottom: 30px;
        }
        .price-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 12px;
          color: #666;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          margin-top: 15px;
          padding-top: 15px;
          border-top: 2px solid #667eea;
          font-size: 1.5rem;
          font-weight: 700;
          color: #667eea;
        }
        .payment-methods {
          margin-bottom: 30px;
        }
        .payment-option {
          display: flex;
          align-items: center;
          padding: 20px;
          border: 2px solid #e0e0e0;
          border-radius: 15px;
          margin-bottom: 15px;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .payment-option:hover {
          border-color: #667eea;
          transform: translateY(-2px);
        }
        .payment-option.selected {
          border-color: #667eea;
          background: linear-gradient(135deg, #667eea10 0%, #764ba210 100%);
        }
        .radio-circle {
          width: 24px;
          height: 24px;
          border: 2px solid #667eea;
          border-radius: 50%;
          margin-right: 15px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .radio-circle-inner {
          width: 12px;
          height: 12px;
          background: #667eea;
          border-radius: 50%;
        }
        .payment-info {
          flex: 1;
        }
        .payment-name {
          font-size: 1.1rem;
          font-weight: 600;
          color: #333;
        }
        .payment-desc {
          font-size: 0.85rem;
          color: #999;
        }
        .payment-icon {
          font-size: 2rem;
          margin-left: 15px;
        }
        .pay-button {
          width: 100%;
          padding: 18px;
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
          border: none;
          border-radius: 15px;
          font-size: 1.1rem;
          font-weight: 700;
          cursor: pointer;
          transition: all 0.3s ease;
          text-transform: uppercase;
        }
        .pay-button:hover:not(:disabled) {
          transform: translateY(-2px);
        }
        .pay-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .back-button {
          width: 100%;
          padding: 15px;
          background: transparent;
          color: #667eea;
          border: 2px solid #667eea;
          border-radius: 15px;
          font-size: 1rem;
          font-weight: 600;
          cursor: pointer;
          margin-top: 15px;
          transition: all 0.3s ease;
        }
        .back-button:hover:not(:disabled) {
          background: #667eea;
          color: white;
        }
        .processing-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.7);
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          z-index: 1000;
        }
        .spinner {
          width: 60px;
          height: 60px;
          border: 5px solid rgba(255, 255, 255, 0.3);
          border-top: 5px solid white;
          border-radius: 50%;
          animation: spin 1s linear infinite;
        }
        .processing-text {
          color: white;
          font-size: 1.2rem;
          margin-top: 20px;
        }
        .razorpay-status {
          text-align: center;
          padding: 10px;
          margin-bottom: 20px;
          border-radius: 10px;
          font-size: 0.9rem;
        }
        .razorpay-loading {
          background: #fff3cd;
          color: #856404;
        }
        .razorpay-ready {
          background: #d4edda;
          color: #155724;
        }
      `}</style>

      <div className="payment-container">
        {isProcessing && (
          <div className="processing-overlay">
            <div className="spinner"></div>
            <p className="processing-text">Processing...</p>
          </div>
        )}

        <div className="payment-card">
          {!razorpayLoaded && (
            <div className="razorpay-status razorpay-loading">
              ⏳ Loading payment gateway...
            </div>
          )}
          {razorpayLoaded && (
            <div className="razorpay-status razorpay-ready">
              ✅ Payment gateway ready
            </div>
          )}

          <div className="payment-header">
            <h1 className="payment-title">🍽️ Payment</h1>
            <p className="order-number">Order #{orderNumber}</p>
          </div>

          <div className="items-section">
            <h3 style={{ fontSize: "1rem", marginBottom: "15px", color: "#333" }}>
              Order Items
            </h3>
            {cart.map((item, index) => (
              <div key={index} className="item-row">
                <span>
                  {item.name} × {toNumber(item.qty)}
                </span>
                <span>
                  ₹{(toNumber(item.price) * toNumber(item.qty)).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <div className="price-summary">
            <div className="total-row">
              <span>Total</span>
              <span>₹{finalTotal.toFixed(2)}</span>
            </div>
          </div>

          <div className="payment-methods">
            <h3 style={{ fontSize: "1.1rem", fontWeight: 600, marginBottom: "15px" }}>
              Select Payment Method
            </h3>

            <div
              className={`payment-option ${paymentMethod === "online" ? "selected" : ""}`}
              onClick={() => setPaymentMethod("online")}
            >
              <div className="radio-circle">
                {paymentMethod === "online" && <div className="radio-circle-inner" />}
              </div>
              <div className="payment-info">
                <div className="payment-name">Online Payment</div>
                <div className="payment-desc">Pay via Razorpay (UPI, Cards)</div>
              </div>
              <span className="payment-icon">💳</span>
            </div>

            <div
              className={`payment-option ${paymentMethod === "counter" ? "selected" : ""}`}
              onClick={() => setPaymentMethod("counter")}
            >
              <div className="radio-circle">
                {paymentMethod === "counter" && <div className="radio-circle-inner" />}
              </div>
              <div className="payment-info">
                <div className="payment-name">Counter Payment</div>
                <div className="payment-desc">Pay at counter</div>
              </div>
              <span className="payment-icon">🏪</span>
            </div>
          </div>

          <button
            className="pay-button"
            onClick={handlePayNow}
            disabled={isProcessing || (paymentMethod === "online" && !razorpayLoaded)}
          >
            {isProcessing ? "Processing..." : "Confirm & Pay"}
          </button>

          <button className="back-button" onClick={onBack} disabled={isProcessing}>
            ← Back
          </button>
        </div>
      </div>
    </>
  );
};

export default PaymentPage;