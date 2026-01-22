import React, { useEffect, useState } from 'react';
import api from './api';
import Link from 'next/link';
import { getUserDetails } from './utils';

const Orders = () => {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState('');

    useEffect(() => {
        const user = getUserDetails();
        if (user) {
            setRole(user.role);
        }
        fetchOrders();
    }, []);

    const fetchOrders = async () => {
        try {
            setLoading(true);
            const res = await api.get('/orders');
            setOrders(res.data.data || []);
        } catch (error) {
            console.error(error);
            alert('Error fetching orders');
        } finally {
            setLoading(false);
        }
    };

    const updateStatus = async (id, newStatus) => {
        try {
            await api.patch(`/orders/${id}`, { OrderStatus: newStatus });
            fetchOrders();
        } catch (error) {
            alert('Error updating status');
        }
    };

    if (loading) return <div className="container">Loading...</div>;

    return (
        <div className="container">
            <nav className="navbar">
                <Link href="/dashboard">Back to Dashboard</Link>
                <span>Orders</span>
            </nav>

            <h2>Current Orders</h2>
            <table>
                <thead>
                    <tr>
                        <th>Order ID</th>
                        <th>Table ID</th>
                        <th>Total</th>
                        <th>Status</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {orders.map(order => (
                        <tr key={order.OrderID}>
                            <td>{order.OrderID}</td>
                            <td>{order.TableID}</td>
                            <td>${order.TotalAmount}</td>
                            <td>{order.OrderStatus}</td>
                            <td>
                                {role === 'Chef' && order.OrderStatus === 'pending' && (
                                    <button onClick={() => updateStatus(order.OrderID, 'preparing')}>Start Preparing</button>
                                )}
                                {role === 'Chef' && order.OrderStatus === 'preparing' && (
                                    <button className="btn-success" onClick={() => updateStatus(order.OrderID, 'served')}>Mark Served</button>
                                )}

                                {role === 'Cashier' && order.OrderStatus === 'served' && (
                                    <button className="btn-success" onClick={() => updateStatus(order.OrderID, 'paid')}>Mark Paid</button>
                                )}

                                {(role === 'Waiter' || role === 'Manager' || role === 'Admin') && (
                                    <span>View Only</span>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Orders;
