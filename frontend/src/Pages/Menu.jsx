import React, { useState, useEffect } from "react";
import "./Menu.css";
import OrderSummary from "./OrderSummary";
import PaymentPage from "./PaymentPage";
import Bill from "./Bill";

const Menu = () => {
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [currentPage, setCurrentPage] = useState("menu");
  const [orderData, setOrderData] = useState(null);
const customerName = localStorage.getItem("userName");
const customerPhone = localStorage.getItem("userPhone");

  const categoryButtons = [
    { name: "Starters", key: "starters", emoji: "🥟", description: "Fresh & Light" },
    { name: "Main Course", key: "main_course", emoji: "🍛", description: "Hearty & Filling" },
    { name: "Snacks", key: "snacks", emoji: "🍔", description: "Quick Bites" },
    { name: "Beverages", key: "beverages", emoji: "🥤", description: "Refresh & Relax" },
    { name: "Desserts", key: "desserts", emoji: "🍰", description: "Sweet Treats" },
  ];

  const categorySubcategories = {
    "starters": ["Soups", "Salads", "Fries", "Manchurian", "Spring rolls"],
    "main_course": ["Rice dishes", "Curry dishes", "Noodles / Pasta", "Rotis / Naan", "Combos"],
    "snacks": ["Sandwiches", "Burgers", "Momos", "Wraps", "Cutlets"],
    "beverages": ["Tea", "Coffee", "Fresh juices", "Soft drinks", "Milkshakes"],
    "desserts": ["Ice cream", "Cakes", "Pastries", "Puddings", "Indian sweets"]
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const fetchMenu = async () => {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/categories/");
      const data = await response.json();
      setCategories(data || []);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching menu:", error);
      setLoading(false);
    }
  };

  const getItemsBySubcategory = (subcategory) => {
    if (!categories.length) return [];

    let allItems = [];

    categories.forEach(cat => {
      cat.subcategories?.forEach(sub => {
        // ✅ Check if this subcategory matches the selected one
        if (sub.name === subcategory && sub.items) {
          sub.items.forEach(item => {
            if (item) {
              allItems.push({
                id: item.id,
                name: item.name || "Unknown Item",
                price: item.price || 0,
                quantity_left: item.quantity_left || 0,
                image: item.image || null,
                category: cat.name,
                subcategory: sub.name,
              });
            }
          });
        }
      });
    });

    return allItems;
  };

  const addToCart = (item, quantity) => {
    if (!item) {
      alert("❌ Failed to add item: Item not found");
      return;
    }

    const numQuantity = parseInt(quantity) || 1;

    setCart(prev => {
      const existingItem = prev.find(i => i.id === item.id);

      if (existingItem) {
        console.log(`Updating ${item.name}: ${existingItem.qty} + ${numQuantity}`);
        return prev.map(i =>
          i.id === item.id ? { ...i, qty: i.qty + numQuantity } : i
        );
      } else {
        console.log(`Adding new item: ${item.name} x ${numQuantity}`);
        return [...prev, { ...item, qty: numQuantity }];
      }
    });

    alert(`✅ Added ${numQuantity} x ${item.name} to cart!`);
  };

  const handleProceedToPayment = (orderNumber, total) => {
    setOrderData({ orderNumber, total });
    setCurrentPage("payment");
  };

  const handlePaymentComplete = async (paymentMethod, orderNumber, total, cartItems) => {
    try {
      console.log('📦 Received in handlePaymentComplete:', {
        paymentMethod,
        orderNumber,
        total,
        cartItems
      });
      
      if (!paymentMethod || !orderNumber || !total) {
        console.error('Missing required parameters');
        alert("❌ Failed to save order: Missing payment information");
        return;
      }

      if (!cartItems || !Array.isArray(cartItems) || cartItems.length === 0) {
        console.error('Invalid cart items:', cartItems);
        alert("❌ Failed to save order: Invalid cart data");
        return;
      }

      
  console.log('✅ Moving to bill page');
      
       setOrderData({ 
  orderNumber, 
  total, 
  cart: cartItems,
  paymentMethod,
  customerName,
  customerPhone
});

      setCurrentPage("bill");

    } catch (error) {
      console.error("❌ Error in handlePaymentComplete:", error);
      alert("❌ Failed to complete order: " + error.message);
    }
  };

  const handleCloseBill = () => {
    setCart([]);
    setOrderData(null);
    setCurrentPage("menu");
    setSelectedCategory(null);
    setSelectedSubcategory(null);
  };

  // Handle back button clicks with explicit logging
  const handleBackToMenu = () => {
    console.log("🔙 Back to Menu clicked - Resetting category selection");
    console.log("Current state:", { selectedCategory, selectedSubcategory });
    setSelectedCategory(null);
    setSelectedSubcategory(null);
    console.log("State reset complete");
  };

  const handleBackToCategory = () => {
    console.log("🔙 Back to Category clicked - Resetting subcategory");
    console.log("Current state:", { selectedCategory, selectedSubcategory });
    setSelectedSubcategory(null);
    console.log("Subcategory reset complete");
  };

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-box">
          <div className="loading-icon">🍽️</div>
          <p>Loading delicious menu...</p>
        </div>
      </div>
    );
  }

  if (currentPage === "orderSummary") {
    return (
      <OrderSummary
        cart={cart}
        onUpdateCart={setCart}
        onProceedToPayment={handleProceedToPayment}
        onBack={() => setCurrentPage("menu")}
      />
    );
  }

  if (currentPage === "payment" && orderData) {
    return (
      <PaymentPage
        orderNumber={orderData.orderNumber}
        total={orderData.total}
        cart={cart}
        onPaymentComplete={handlePaymentComplete}
        onBack={() => setCurrentPage("orderSummary")}
      />
    );
  }

  if (currentPage === "bill" && orderData) {
    return (
      <Bill
  orderNumber={orderData.orderNumber}
  total={orderData.total}
  cart={orderData.cart}
  paymentMethod={orderData.paymentMethod}
  customerName={orderData.customerName}
  customerPhone={orderData.customerPhone}
  onClose={handleCloseBill}
/>

    );
  }

  // ✅ Define these BEFORE using them in any conditional blocks
  const currentCategory = categoryButtons.find(c => c.key === selectedCategory) || {};
  const items = selectedSubcategory ? getItemsBySubcategory(selectedSubcategory) : [];

  // Main Category Selection
  if (!selectedCategory) {
    return (
      <div className="menu-page">
        <h1>Our Digital Canteen</h1>
        <p className="subtitle">Choose your favorite category and explore!</p>

        <div className="category-grid">
          {categoryButtons.map(cat => (
            <div
              key={cat.key}
              className="category-card"
              data-category={cat.key}
              onClick={() => setSelectedCategory(cat.key)}
            >
              <div className="category-emoji">{cat.emoji}</div>
              <div className="category-card-content">
                <h2>{cat.name}</h2>
                <p>{cat.description}</p>
                <span className="explore-btn">Explore <span>→</span></span>
              </div>
            </div>
          ))}
        </div>

        {cart.length > 0 && (
          <div className="floating-cart-btn" onClick={() => setCurrentPage("orderSummary")}>
            🛒<span className="cart-badge">{cart.length}</span>
          </div>
        )}
      </div>
    );
  }

  // Subcategory Selection
  if (selectedCategory && !selectedSubcategory) {
    const subcategories = categorySubcategories[selectedCategory] || [];
    return (
      <div className="menu-page">
        <button 
          className="back-btn" 
          onClick={handleBackToMenu}
        >
          ← Back to Menu
        </button>

        <h1>{currentCategory.emoji} {currentCategory.name}</h1>
        <p className="subtitle">Select a subcategory</p>

        <div className="subcategory-list">
          {subcategories.length ? subcategories.map(sub => (
            <div key={sub} className="subcategory-card" data-subcategory={sub} onClick={() => setSelectedSubcategory(sub)}>
              <div className="subcategory-card-content">
                <h3>{sub}</h3>
                <span className="arrow">→</span>
              </div>
            </div>
          )) : <p>No subcategories available.</p>}
        </div>

        {cart.length > 0 && (
          <div className="floating-cart-btn" onClick={() => setCurrentPage("orderSummary")}>
            🛒<span className="cart-badge">{cart.length}</span>
          </div>
        )}
      </div>
    );
  }

  // Items Display
  if (selectedCategory && selectedSubcategory) {
    return (
      <div className="menu-page">
        <button 
          className="back-btn" 
          onClick={handleBackToCategory}
        >
          ← Back to {currentCategory.name}
        </button>

        <h1>{selectedSubcategory}</h1>
        <p className="subtitle">{currentCategory.emoji} {currentCategory.name}</p>

        {items.length === 0 ? (
          <div className="empty-box">
            <p className="empty-emoji">😋</p>
            <p className="empty-title">Coming Soon!</p>
            <p className="empty-text">No items available in this subcategory yet.</p>
          </div>
        ) : (
          <div className="items-grid">
            {items.map(item => (
              <div className="item-card" key={item.id}>
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    onError={e => {
                      e.target.style.display = "none";
                      e.target.nextElementSibling.style.display = "flex";
                    }}
                    style={{ width: "100%", height: "200px", objectFit: "cover" }}
                  />
                ) : null}
                <div className="image-placeholder" style={{
                  width: "100%", height: "200px", backgroundColor: "#f0f0f0",
                  display: "none", alignItems: "center", justifyContent: "center",
                  flexDirection: "column", color: "#999"
                }}>
                  <span style={{ fontSize: "48px" }}>🍽️</span>
                  <span>Image not available</span>
                </div>
                <div className="item-content">
                  <h3>{item.name}</h3>
                  <p className="item-category">{item.category}</p>
                  <p className="price">₹{item.price}</p>
                  <p className="stock-info">Available: {item.quantity_left}</p>

                  <div className="cart-row">
                    <input type="number" min="1" max={item.quantity_left || 1} defaultValue="1" id={`qty-${item.id}`} />
                    <button onClick={() => {
                      const qtyInput = document.getElementById(`qty-${item.id}`);
                      const qty = parseInt(qtyInput?.value || 1);
                      console.log(`Adding ${item.name}: quantity=${qty}`);
                      addToCart(item, qty);
                    }}>Add to Cart 🛒</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {cart.length > 0 && (
          <>
            <div className="floating-cart-btn" onClick={() => setCurrentPage("orderSummary")}>
              🛒<span className="cart-badge">{cart.length}</span>
            </div>
            <div className="go-to-orders-container">
              <button className="go-to-orders-btn" onClick={() => setCurrentPage("orderSummary")}>
                📋 Go to My Orders ({cart.length} {cart.length === 1 ? "item" : "items"})
              </button>
            </div>
          </>
        )}
      </div>
    );
  }

  return null;
};

export default Menu;
