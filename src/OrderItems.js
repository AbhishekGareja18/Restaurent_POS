import React, { useState, useEffect } from 'react';
import api from './api';
import { useRouter } from 'next/router';
import Link from 'next/link';

const OrderItems = () => {
    const router = useRouter();
    const { tableId } = router.query;

    const [menuItems, setMenuItems] = useState([]);
    const [cart, setCart] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchMenu();
    }, []);

    const fetchMenu = async () => {
        try {
            const res = await api.get('/menu-items');
            setMenuItems(res.data.data || []);
            setLoading(false);
        } catch (error) {
            alert('Error loading menu');
            setLoading(false);
        }
    };

    const addToCart = (item) => {
        const existing = cart.find(c => c.MenuItemID === item.MenuItemID);
        if (existing) {
            setCart(cart.map(c => c.MenuItemID === item.MenuItemID ? { ...c, quantity: c.quantity + 1 } : c));
        } else {
            setCart([...cart, { ...item, quantity: 1 }]);
        }
    };

    const removeFromCart = (itemId) => {
        setCart(cart.filter(c => c.MenuItemID !== itemId));
    };

    const updateQuantity = (itemId, change) => {
        setCart(cart.map(c => {
            if (c.MenuItemID === itemId) {
                const newQty = c.quantity + change;
                return newQty > 0 ? { ...c, quantity: newQty } : c;
            }
            return c;
        }));
    };

    const submitOrder = async () => {
        if (!tableId) {
            alert("No table selected");
            return;
        }
        if (cart.length === 0) {
            alert("Cart is empty");
            return;
        }

        try {
            // 1. Create the Order first
            const orderRes = await api.post('/orders', {
                TableID: parseInt(tableId),
                OrderStatus: 'pending'
            });

            // Extract OrderID
            const orderId = orderRes.data.data.OrderID;
            if (!orderId) throw new Error("Failed to get Order ID");

            // 2. Add each item to the order
            // Execute in sequence or parallel? Parallel is faster.
            const itemPromises = cart.map(item =>
                api.post('/order-items', {
                    OrderID: orderId,
                    MenuItemID: item.MenuItemID,
                    Quantity: item.quantity
                })
            );

            await Promise.all(itemPromises);

            alert('Order placed successfully!');
            router.push('/dashboard');
        } catch (error) {
            console.error(error);
            alert('Failed to place order: ' + (error.response?.data?.message || error.message));
        }
    };

    const total = cart.reduce((sum, item) => sum + (item.MenuItemPrice * item.quantity), 0);

    if (loading) return <div className="container">Loading...</div>;

    return (
        <div className="container">
            <nav className="navbar">
                <Link href="/tables">Back to Tables</Link>
                <span>Create Order for Table {tableId}</span>
            </nav>

            <div style={{ display: 'flex', gap: '20px' }}>
                <div style={{ flex: 1 }}>
                    <h3>Menu</h3>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                        {menuItems.map(item => (
                            <div key={item.MenuItemID} className="card">
                                <h4>{item.MenuItemName}</h4>
                                <p>${item.MenuItemPrice}</p>
                                <button onClick={() => addToCart(item)}>Add</button>
                            </div>
                        ))}
                    </div>
                </div>

                <div style={{ flex: 1, borderLeft: '1px solid #ccc', paddingLeft: '20px' }}>
                    <h3>Current Order</h3>
                    {cart.length === 0 ? <p>No items added</p> : (
                        <table>
                            <thead>
                                <tr>
                                    <th>Item</th>
                                    <th>Qty</th>
                                    <th>Price</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {cart.map(item => (
                                    <tr key={item.MenuItemID}>
                                        <td>{item.MenuItemName}</td>
                                        <td>
                                            <button style={{ padding: '2px 5px', marginRight: '5px' }} onClick={() => updateQuantity(item.MenuItemID, -1)}>-</button>
                                            {item.quantity}
                                            <button style={{ padding: '2px 5px', marginLeft: '5px' }} onClick={() => updateQuantity(item.MenuItemID, 1)}>+</button>
                                        </td>
                                        <td>${(item.MenuItemPrice * item.quantity).toFixed(2)}</td>
                                        <td><button className="btn-danger" onClick={() => removeFromCart(item.MenuItemID)}>X</button></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                    <h3 style={{ marginTop: '20px' }}>Total: ${total.toFixed(2)}</h3>
                    <button className="btn-success" style={{ width: '100%' }} onClick={submitOrder}>Place Order</button>
                </div>
            </div>
        </div>
    );
};

export default OrderItems;
