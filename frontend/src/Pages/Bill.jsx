import React from "react";

const Bill = ({
  orderNumber,
  total,
  cart,
  paymentMethod,
  customerName,
  customerEmail,
  onClose,
}) => {

  // Get user data from localStorage (from login)
  const storedName = localStorage.getItem("userName");
  const storedEmail = localStorage.getItem("userEmail");

  // Use stored data if props are empty
  const finalCustomerName = customerName || storedName || "Guest";
  const finalCustomerEmail = customerEmail || storedEmail || "";

 
  
  // Email send handler (manual send only)
  const handleEmailSend = async () => {
    let emailToSend = finalCustomerEmail;

    if (!emailToSend || emailToSend === "N/A") {
      emailToSend = prompt(
        "Please enter your email address to receive the bill:"
      );
      if (!emailToSend) {
        alert("❌ Email address is required to send the bill.");
        return;
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(emailToSend)) {
        alert("❌ Please enter a valid email address.");
        return;
      }
    }

    const billData = {
      customer_email: emailToSend,
      order_number: orderNumber,
      total_amount: total.toFixed(2),
      customer_name: finalCustomerName,
      payment_method:
        paymentMethod === "counter" ? "Counter Payment" : "Online Payment",
      items: cart.map((item) => ({
        name: item.name,
        qty: item.qty,
        price: item.price,
        total: (item.price * item.qty).toFixed(2),
      })),
   
      date: new Date().toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      }),
    };

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/api/send-bill-email/",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(billData),
        }
      );

      const data = await response.json();

      if (response.ok && data.success) {
        alert(`✅ Bill sent successfully to ${emailToSend}!`);
      } else {
        alert(`❌ Failed to send email: ${data.error || "Unknown error"}`);
      }
    } catch (error) {
      console.error("Error sending email:", error);
      alert(
        "❌ Failed to send email. Make sure Django server is running on port 8000."
      );
    }
  };

  const styles = {
    overlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      background: "rgba(0, 0, 0, 0.5)",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      zIndex: 2000,
      animation: "fadeIn 0.3s ease",
    },
    container: {
      background: "white",
      maxWidth: "600px",
      width: "100%",
      maxHeight: "90vh",
      overflowY: "auto",
      borderRadius: "15px",
      position: "relative",
      animation: "slideUp 0.3s ease",
    },
    content: {
      padding: "40px",
    },
    header: {
      textAlign: "center",
      marginBottom: "30px",
      paddingBottom: "20px",
      borderBottom: "3px solid #667eea",
    },
    title: {
      fontSize: "2.5rem",
      margin: 0,
      background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      backgroundClip: "text",
    },
    tagline: {
      margin: "5px 0 0 0",
      color: "#666",
      fontSize: "1rem",
    },
    paidSeal: {
      position: "absolute",
      top: "40px",
      right: "40px",
      width: "100px",
      height: "100px",
      transform: "rotate(-15deg)",
      animation: "stampIn 0.5s ease 0.3s both",
    },
    sealInner: {
      width: "100%",
      height: "100%",
      border: "3px solid #22c55e",
      borderRadius: "50%",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: "rgba(34, 197, 94, 0.1)",
    },
    sealCheck: {
      fontSize: "2.5rem",
      color: "#22c55e",
      fontWeight: "bold",
    },
    sealText: {
      fontSize: "0.9rem",
      fontWeight: "bold",
      color: "#22c55e",
      marginTop: "-5px",
    },
    details: {
      marginBottom: "30px",
    },
    detailRow: {
      display: "flex",
      justifyContent: "space-between",
      marginBottom: "10px",
      padding: "8px 0",
    },
    detailLabel: {
      color: "#333",
      fontWeight: "bold",
      minWidth: "150px",
    },
    detailValue: {
      color: "#666",
      textAlign: "right",
      flex: 1,
      wordBreak: "break-word",
    },
    table: {
      width: "100%",
      borderCollapse: "collapse",
      marginBottom: "20px",
    },
    thead: {
      background: "#f8f9ff",
    },
    th: {
      textAlign: "left",
      padding: "12px 10px",
      fontWeight: 600,
      color: "#333",
      borderBottom: "2px solid #e0e0e0",
    },
    thRight: {
      textAlign: "right",
    },
    td: {
      padding: "12px 10px",
      borderBottom: "1px solid #e0e0e0",
      color: "#666",
    },
    tdRight: {
      textAlign: "right",
    },
    summary: {
      borderTop: "2px solid #e0e0e0",
      paddingTop: "15px",
      marginTop: "15px",
    },
    summaryRow: {
      display: "flex",
      justifyContent: "space-between",
      marginBottom: "10px",
      padding: "5px 0",
    },
    discountRow: {
      color: "#22c55e",
      fontWeight: 500,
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
    footer: {
      textAlign: "center",
      marginTop: "40px",
      paddingTop: "20px",
      borderTop: "2px solid #e0e0e0",
    },
    footerText: {
      margin: "5px 0",
      color: "#666",
    },
    footerSmall: {
      fontSize: "0.9rem",
      color: "#999",
    },
    actions: {
      display: "flex",
      gap: "10px",
      marginTop: "30px",
      flexWrap: "wrap",
    },
    actionBtn: {
      flex: 1,
      minWidth: "180px",
      padding: "12px",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      fontSize: "1rem",
      fontWeight: "bold",
      transition: "all 0.3s",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      color: "white",
    },
    emailBtn: {
      background: "#f59e0b",
    },
    closeBtn: {
      background: "#22c55e",
    },
  };

  return (
    <div style={styles.overlay}>
      <div style={styles.container}>
        <div style={styles.content}>
          {/* Header */}
          <div style={styles.header}>
            <h1 style={styles.title}>Urban Feast</h1>
            <p style={styles.tagline}>Digital Canteen</p>
          </div>

          {/* Paid Seal */}
          {paymentMethod === "online" && (
            <div style={styles.paidSeal}>
              <div style={styles.sealInner}>
                <div style={styles.sealCheck}>✓</div>
                <div style={styles.sealText}>PAID</div>
              </div>
            </div>
          )}

          {/* Customer & Order Details */}
          <div style={styles.details}>
            <div style={styles.detailRow}>
              <strong style={styles.detailLabel}>Customer Name:</strong>
              <span style={styles.detailValue}>{finalCustomerName}</span>
            </div>

            <div style={styles.detailRow}>
              <strong style={styles.detailLabel}>Email Address:</strong>
              <span style={styles.detailValue}>
                {finalCustomerEmail || "N/A"}
              </span>
            </div>

            <div style={styles.detailRow}>
              <strong style={styles.detailLabel}>Order Number:</strong>
              <span style={styles.detailValue}>{orderNumber}</span>
            </div>

            <div style={styles.detailRow}>
              <strong style={styles.detailLabel}>Date & Time:</strong>
              <span style={styles.detailValue}>
                {new Date().toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              </span>
            </div>

            <div style={styles.detailRow}>
              <strong style={styles.detailLabel}>Payment Method:</strong>
              <span style={styles.detailValue}>
                {paymentMethod === "online"
                  ? "Online (QR Code)"
                  : "Counter Payment"}
              </span>
            </div>
          </div>

          {/* Items Table */}
          <table style={styles.table}>
            <thead style={styles.thead}>
              <tr>
                <th style={styles.th}>Item</th>
                <th style={{ ...styles.th, ...styles.thRight }}>Qty</th>
                <th style={{ ...styles.th, ...styles.thRight }}>Price</th>
                <th style={{ ...styles.th, ...styles.thRight }}>Total</th>
              </tr>
            </thead>
            <tbody>
              {cart.map((item, index) => (
                <tr key={index}>
                  <td style={styles.td}>{item.name}</td>
                  <td style={{ ...styles.td, ...styles.tdRight }}>
                    {item.qty}
                  </td>
                  <td style={{ ...styles.td, ...styles.tdRight }}>
                    ₹{item.price}
                  </td>
                  <td style={{ ...styles.td, ...styles.tdRight }}>
                    ₹{item.price * item.qty}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Price Summary */}
          {/* Price Summary */}
<div style={styles.summary}>
  <div style={{ ...styles.summaryRow, ...styles.totalRow }}>
    <span>Total:</span>
    <span style={styles.totalAmount}>₹{total.toFixed(2)}</span>
  </div>
</div>

          {/* Footer */}
          <div style={styles.footer}>
            <p style={styles.footerText}>Thank you for your order!</p>
            <p style={styles.footerSmall}>Urban Feast - Digital Canteen</p>
          </div>

          {/* Action Buttons */}
          <div style={styles.actions}>
            <button
              style={{ ...styles.actionBtn, ...styles.emailBtn }}
              onClick={handleEmailSend}
            >
              📧 Send to Email
            </button>
            <button
              style={{ ...styles.actionBtn, ...styles.closeBtn }}
              onClick={onClose}
            >
              ✕ Close
            </button>
          </div>
        </div>
      </div>

      {/* Animations */}
      <style>
        {`
          @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
          }

          @keyframes slideUp {
            from { transform: translateY(50px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
          }

          @keyframes stampIn {
            0% {
              transform: rotate(-15deg) scale(0);
              opacity: 0;
            }
            50% {
              transform: rotate(-15deg) scale(1.2);
            }
            100% {
              transform: rotate(-15deg) scale(1);
              opacity: 1;
            }
          }
        `}
      </style>
    </div>
  );
};

export default Bill;
