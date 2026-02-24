import React, { useState } from "react";

const OrderSummary = ({ cart, onUpdateCart, onProceedToPayment, onBack }) => {
  const [orderNumber] = useState(`UF${Date.now().toString().slice(-8)}`);

  const removeItem = (index) => {
    const newCart = cart.filter((_, i) => i !== index);
    onUpdateCart(newCart);
  };

  const updateQuantity = (index, newQty) => {
    if (newQty < 1) return;
    const newCart = [...cart];
    newCart[index].qty = newQty;
    onUpdateCart(newCart);
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const styles = {
    page: {
      padding: "20px",
      maxWidth: "1000px",
      margin: "0 auto",
      minHeight: "100vh",
      background: "#f5f5f5",
    },
    container: {
      background: "white",
      padding: "30px",
      borderRadius: "15px",
      boxShadow: "0 2px 15px rgba(0, 0, 0, 0.1)",
    },
    heading: {
      marginBottom: "10px",
      fontSize: "2rem",
      color: "#333",
    },
    orderNumber: {
      color: "#666",
      marginBottom: "30px",
      fontSize: "1.1rem",
    },
    backBtn: {
      background: "#667eea",
      color: "white",
      border: "none",
      padding: "10px 20px",
      borderRadius: "8px",
      cursor: "pointer",
      marginBottom: "20px",
      fontSize: "1rem",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      transition: "all 0.3s",
    },
    cartList: {
      marginBottom: "30px",
    },
    cartItem: {
      display: "flex",
      gap: "20px",
      padding: "20px",
      borderBottom: "1px solid #e0e0e0",
      alignItems: "center",
      flexWrap: "wrap",
    },
    image: {
      width: "100px",
      height: "100px",
      objectFit: "cover",
      borderRadius: "10px",
    },
    details: {
      flex: 1,
    },
    itemName: {
      margin: "0 0 5px 0",
      fontSize: "1.2rem",
      color: "#333",
    },
    category: {
      color: "#666",
      fontSize: "0.9rem",
      margin: "5px 0",
    },
    price: {
      color: "#667eea",
      fontWeight: "bold",
      fontSize: "1.1rem",
      margin: "5px 0",
    },
    qtyControls: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
    },
    qtyBtn: {
      width: "30px",
      height: "30px",
      border: "2px solid #667eea",
      background: "white",
      borderRadius: "5px",
      cursor: "pointer",
      fontWeight: "bold",
      fontSize: "1rem",
      transition: "all 0.3s",
    },
    qtyDisplay: {
      minWidth: "30px",
      textAlign: "center",
      fontWeight: "bold",
      fontSize: "1.1rem",
    },
    itemTotal: {
      minWidth: "100px",
      textAlign: "right",
      fontWeight: "bold",
      fontSize: "1.2rem",
      color: "#333",
    },
    removeBtn: {
      background: "#ff4444",
      color: "white",
      border: "none",
      padding: "8px 12px",
      borderRadius: "5px",
      cursor: "pointer",
      fontSize: "1.2rem",
      transition: "all 0.3s",
    },
    priceSummary: {
      borderTop: "2px solid #e0e0e0",
      paddingTop: "20px",
      marginTop: "20px",
    },
    priceRow: {
      display: "flex",
      justifyContent: "space-between",
      marginBottom: "10px",
      fontSize: "1.1rem",
    },
    totalRow: {
      fontSize: "1.5rem",
      fontWeight: "bold",
      marginTop: "15px",
      paddingTop: "15px",
      borderTop: "2px solid #e0e0e0",
    },
    totalAmount: {
      color: "#667eea",
    },
    proceedBtn: {
      width: "100%",
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      color: "white",
      border: "none",
      padding: "15px",
      borderRadius: "10px",
      cursor: "pointer",
      fontSize: "1.2rem",
      fontWeight: "bold",
      marginTop: "30px",
      transition: "all 0.3s",
    },
    emptyContainer: {
      padding: "60px 20px",
      textAlign: "center",
      background: "white",
      borderRadius: "15px",
      margin: "40px auto",
      maxWidth: "500px",
    },
    emptyIcon: {
      fontSize: "5rem",
      marginBottom: "20px",
      opacity: 0.5,
    },
    emptyHeading: {
      color: "#666",
      marginBottom: "30px",
    },
    continueBtn: {
      background: "#667eea",
      color: "white",
      border: "none",
      padding: "12px 30px",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "1rem",
      fontWeight: 600,
      transition: "all 0.3s",
    },
  };

  if (cart.length === 0) {
    return (
      <div style={styles.emptyContainer}>
        <div style={styles.emptyIcon}>🛒</div>
        <h2 style={styles.emptyHeading}>Your cart is empty</h2>
        <button style={styles.continueBtn} onClick={onBack}>
          Continue Shopping
        </button>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={onBack}>
        ← Back to Menu
      </button>

      <div style={styles.container}>
        <h1 style={styles.heading}>Order Summary</h1>
        <p style={styles.orderNumber}>Order #{orderNumber}</p>

        <div style={styles.cartList}>
          {cart.map((item, index) => (
            <div key={index} style={styles.cartItem}>
              <img src={item.image} alt={item.name} style={styles.image} />

              <div style={styles.details}>
                <h3 style={styles.itemName}>{item.name}</h3>
                <p style={styles.category}>{item.category}</p>
                <p style={styles.price}>₹{item.price}</p>
              </div>

              <div style={styles.qtyControls}>
                <button
                  style={styles.qtyBtn}
                  onClick={() => updateQuantity(index, item.qty - 1)}
                >
                  -
                </button>
                <span style={styles.qtyDisplay}>{item.qty}</span>
                <button
                  style={styles.qtyBtn}
                  onClick={() => updateQuantity(index, item.qty + 1)}
                >
                  +
                </button>
              </div>

              <div style={styles.itemTotal}>
                ₹{item.price * item.qty}
              </div>

              <button
                style={styles.removeBtn}
                onClick={() => removeItem(index)}
              >
                🗑️
              </button>
            </div>
          ))}
        </div>

        <div style={styles.priceSummary}>
          <div style={{ ...styles.priceRow, ...styles.totalRow }}>
            <span>Total:</span>
            <span style={styles.totalAmount}>₹{subtotal.toFixed(2)}</span>
          </div>
        </div>

        <button
          style={styles.proceedBtn}
          onClick={() => onProceedToPayment(orderNumber, subtotal)}
        >
          Proceed to Payment
        </button>
      </div>
    </div>
  );
};

export default OrderSummary;