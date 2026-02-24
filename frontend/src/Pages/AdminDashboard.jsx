import React, { useEffect, useState } from 'react';
import axios from 'axios';
import './AdminDashboard.css';




const AdminDashboard = () => {
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [newItem, setNewItem] = useState({ name: '', price: '', subcategory: '', quantity_left: '', image: null });
  const [editingItem, setEditingItem] = useState(null);
  const [editForm, setEditForm] = useState({ name: '', price: '', quantity_left: '', subcategory: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [backendStatus, setBackendStatus] = useState('checking');

  const categories = [
    { label: "🥟 Starters", sub: ["Soups", "Salads", "Fries", "Manchurian", "Spring rolls"] },
    { label: "🍛 Main Course", sub: ["Rice dishes", "Curry dishes", "Noodles / Pasta", "Rotis / Naan", "Combos"] },
    { label: "🍔 Snacks", sub: ["Sandwiches", "Burgers", "Momos", "Wraps", "Cutlets"] },
    { label: "🥤 Beverages", sub: ["Tea", "Coffee", "Fresh juices", "Soft drinks", "Milkshakes"] },
    { label: "🍰 Desserts", sub: ["Ice cream", "Cakes", "Pastries", "Puddings", "Indian sweets"] }
  ];

  useEffect(() => { 
    checkBackend();
    fetchData(); 
  }, []);

  const checkBackend = async () => {
    try {
      await axios.get('http://127.0.0.1:8000/api/categories/');
      setBackendStatus('connected');
    } catch (err) {
      setBackendStatus('disconnected');
      console.error("Backend not responding:", err);
    }
  };

  const fetchData = async () => {
    try {
      const ordersRes = await axios.get('http://127.0.0.1:8000/api/admin/orders/');
      const menuRes = await axios.get('http://127.0.0.1:8000/api/categories/');

      console.log('📦 Orders response raw:', ordersRes.data);
      console.log('📦 Menu response raw:', menuRes.data);

      const ordersArray = Array.isArray(ordersRes.data) 
        ? ordersRes.data 
        : ordersRes.data.orders || ordersRes.data.results || [];
      setOrders(ordersArray);

      let allItems = [];
      menuRes.data.forEach(cat => {
        cat.subcategories.forEach(sub => {
          const itemsWithCategory = sub.items.map(item => ({
            ...item,
            subcategory: sub.name,
            category: cat.name
          }));
          allItems = [...allItems, ...itemsWithCategory];
        });
      });
      setMenuItems(allItems);

      setBackendStatus('connected');
    } catch (err) {
      console.error("Error fetching data:", err);
      setBackendStatus('disconnected');
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    
    if (backendStatus !== 'connected') {
      alert("Backend server not running! Start Django on port 8000.");
      return;
    }

    if (!newItem.image || !newItem.name || !newItem.price || !newItem.quantity_left || !newItem.subcategory) {
      alert("All fields are required!");
      return;
    }

    setIsLoading(true);

    const formData = new FormData();
    formData.append('name', newItem.name.trim());
    formData.append('price', parseFloat(newItem.price));
    formData.append('quantity_left', parseInt(newItem.quantity_left));
    formData.append('subcategory', newItem.subcategory);
    formData.append('is_available', 1);
    formData.append('image', newItem.image);

    try {
      const response = await axios.post('http://127.0.0.1:8000/api/admin/add-item/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        timeout: 10000
      });
      
      console.log("✅ Response:", response.data);
      
      const itemName = response.data?.item?.name || response.data?.name || newItem.name;
      alert(`✅ "${itemName}" added successfully!`);

      setNewItem({ name: '', price: '', subcategory: '', quantity_left: '', image: null });
      document.querySelector('input[type="file"]').value = '';
      await fetchData();
    } catch (err) {
      console.error("❌ Full error:", err);
      console.error("❌ Response data:", err.response?.data);
      alert("❌ Failed to add item: " + (err.response?.data?.error || err.message));
    } finally {
      setIsLoading(false);
    }
  };

  const startEdit = (item) => {
    setEditingItem(item.id);
    setEditForm({
      name: item.name,
      price: item.price,
      quantity_left: item.quantity_left,
      subcategory: item.subcategory
    });
  };

  const cancelEdit = () => {
    setEditingItem(null);
    setEditForm({ name: '', price: '', quantity_left: '', subcategory: '' });
  };

  const saveEdit = async (id) => {
    try {
      await axios.patch(`http://127.0.0.1:8000/api/admin/update-item/${id}/`, editForm);
      alert("✅ Item updated successfully!");
      setEditingItem(null);
      await fetchData();
    } catch (err) {
      console.error("Update error:", err);
      alert("❌ Failed to update: " + (err.response?.data?.error || err.message));
    }
  };

  const deleteItem = async (id) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/admin/delete-item/${id}/`);
      alert("✅ Item deleted successfully!");
      await fetchData();
    } catch (err) {
      console.error("Delete error:", err);
      alert("❌ Failed to delete: " + (err.response?.data?.error || err.message));
    }
  };

  // Helper function to get item name by ID
  const getItemName = (itemId) => {
    const item = menuItems.find(i => i.id === itemId);
    return item ? item.name : `Item #${itemId}`;
  };

  // Helper function to render order items
  const renderOrderItems = (order) => {
    const items = order.items || order.order_items || [];
    
    if (!items || items.length === 0) {
      return <li style={{ color: '#999' }}>No items found</li>;
    }

    return items.map((item, idx) => {
      const itemName = item.food_name || item.name || getItemName(item.food_id || item.id);
      const quantity = item.quantity || 1;
      const price = item.price || 0;

      return (
        <li key={idx} style={{ 
          padding: '8px 0', 
          borderBottom: '1px solid #f0f0f0',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span style={{ fontWeight: '500' }}>{itemName}</span>
          <span style={{ color: '#666' }}>
            x {quantity} (₹{price * quantity})
          </span>
        </li>
      );
    });
  };

  // Update order status function
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      await axios.post(`http://127.0.0.1:8000/api/admin/update-status/${orderId}/`, {
        status: newStatus
      });
      await fetchData();
    } catch (err) {
      console.error("Status update error:", err);
      alert("Failed: " + (err.response?.data?.error || err.message));
    }
  };

  return (
    <div className="admin-dashboard">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1>Admin Control Panel</h1>
        <div style={{ 
          padding: '8px 16px', 
          borderRadius: '5px', 
          background: backendStatus === 'connected' ? '#4caf50' : backendStatus === 'disconnected' ? '#f44336' : '#ff9800',
          color: 'white',
          fontWeight: 'bold'
        }}>
          Backend: {backendStatus === 'connected' ? '✅ Connected' : backendStatus === 'disconnected' ? '❌ Disconnected' : '⏳ Checking...'}
        </div>
      </div>

      {backendStatus === 'disconnected' && (
        <div style={{
          background: '#fff3cd',
          border: '1px solid #ffc107',
          padding: '15px',
          borderRadius: '5px',
          marginBottom: '20px',
          color: '#856404'
        }}>
          ⚠️ Backend server not responding! Make sure Django is running.
        </div>
      )}

      {/* ADD NEW ITEM */}
      <section className="admin-section">
        <h3>Add New Food Item</h3>
        <form onSubmit={handleAddItem} className="add-item-form">
          <input type="text" placeholder="Item Name" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} required disabled={isLoading} />
          <input type="number" step="0.01" placeholder="Price" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} required disabled={isLoading} />
          <input type="number" placeholder="Stock Qty" value={newItem.quantity_left} onChange={e => setNewItem({...newItem, quantity_left: e.target.value})} required disabled={isLoading} />
          
          <select value={newItem.subcategory} onChange={e => setNewItem({...newItem, subcategory: e.target.value})} required disabled={isLoading}>
            <option value="">Select Subcategory</option>
            {categories.map(cat => (
              <optgroup key={cat.label} label={cat.label}>
                {cat.sub.map(s => <option key={s} value={s}>{s}</option>)}
              </optgroup>
            ))}
          </select>

          <input type="file" accept="image/*" onChange={e => setNewItem({...newItem, image: e.target.files[0]})} required disabled={isLoading} />
          <button type="submit" className="btn-add" disabled={isLoading || backendStatus !== 'connected'}>
            {isLoading ? 'Adding...' : 'Add to Menu'}
          </button>
        </form>
      </section>

      {/* MANAGE MENU */}
      <section className="admin-section">
        <h3>Manage Menu & Stock</h3>
        {menuItems.length === 0 ? <p>No menu items found.</p> : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Image</th><th>Name</th><th>Price</th><th>Stock</th><th>Subcategory</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {menuItems.map(item => (
                <tr key={item.id} className={item.quantity_left < 5 ? 'low-stock' : ''}>
                  <td>
                    {item.image ? <img src={item.image} alt={item.name} width="50" height="50" style={{ objectFit: 'cover', borderRadius: '5px' }} onError={e=>e.target.src='https://via.placeholder.com/50?text=No+Image'} /> : <div style={{width:'50px',height:'50px',background:'#ddd',borderRadius:'5px',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'10px',color:'#999'}}>No Image</div>}
                  </td>
                  <td>{editingItem===item.id ? <input type="text" value={editForm.name} onChange={e=>setEditForm({...editForm,name:e.target.value})} className="edit-input"/> : item.name}</td>
                  <td>{editingItem===item.id ? <input type="number" step="0.01" value={editForm.price} onChange={e=>setEditForm({...editForm,price:e.target.value})} className="edit-input"/> : `₹${item.price}`}</td>
                  <td>{editingItem===item.id ? <input type="number" value={editForm.quantity_left} onChange={e=>setEditForm({...editForm,quantity_left:e.target.value})} className="edit-input"/> : <span className={item.quantity_left<5?'low-stock-text':''}>{item.quantity_left}{item.quantity_left<5?' ⚠️':''}</span>}</td>
                  <td>{editingItem===item.id ? <select value={editForm.subcategory} onChange={e=>setEditForm({...editForm,subcategory:e.target.value})} className="edit-input">{categories.map(cat=><optgroup key={cat.label} label={cat.label}>{cat.sub.map(s=><option key={s} value={s}>{s}</option>)}</optgroup>)}</select> : item.subcategory}</td>
                  <td>{editingItem===item.id ? <div className="btn-group"><button onClick={()=>saveEdit(item.id)} className="btn-save">Save</button><button onClick={cancelEdit} className="btn-cancel">Cancel</button></div> : <div className="btn-group"><button onClick={()=>startEdit(item)} className="btn-edit">Edit</button><button onClick={()=>deleteItem(item.id)} className="btn-delete">Delete</button></div>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {/* CUSTOMER ORDERS */}
      <section className="admin-section">
        <h3>Customer Orders</h3>
        <div className="order-grid">
          {orders.length === 0 ? <p>No orders yet.</p> : orders.map(order => (
            <div key={order.id} className="order-card" style={{ display: 'flex', flexDirection: 'column', minHeight: '100%' }}>
              <div style={{ flex: 1 }}>
                <h4>Order #{order.order_number || order.id}</h4>
                <p><strong>Total:</strong> ₹{order.total_amount || order.total}</p>
                <p><strong>Status:</strong> <span style={{
                  padding: '4px 8px',
                  borderRadius: '4px',
                  background: order.status === 'Completed' ? '#d4edda' : order.status === 'Preparing' ? '#fff3cd' : '#f8d7da',
                  color: order.status === 'Completed' ? '#155724' : order.status === 'Preparing' ? '#856404' : '#721c24',
                  fontWeight: 'bold'
                }}>{order.status}</span></p>
                <p><strong>Payment:</strong> {order.payment_method || 'N/A'}</p>
                <div style={{ marginTop: '10px', marginBottom: '15px' }}>
                  <strong>Items:</strong>
                  <ul style={{ 
                    listStyle: 'none', 
                    padding: '10px 0', 
                    margin: '5px 0',
                    background: '#f8f9fa',
                    borderRadius: '5px'
                  }}>
                    {renderOrderItems(order)}
                  </ul>
                </div>
              </div>
              <div className="btn-group" style={{ marginTop: 'auto', paddingTop: '10px' }}>
                <button 
                  onClick={() => updateOrderStatus(order.id, 'Preparing')} 
                  className="btn-preparing"
                  disabled={order.status === 'Preparing'}
                >
                  Preparing
                </button>
                <button 
                  onClick={() => updateOrderStatus(order.id, 'Completed')} 
                  className="btn-completed"
                  disabled={order.status === 'Completed'}
                >
                  Completed
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminDashboard;