import React, { useEffect, useState } from 'react';
import api from './api';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { getUserDetails } from './utils';

const Tables = () => {
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);
    const [role, setRole] = useState('');
    const [tableNumber, setTableNumber] = useState('');
    const [capacity, setCapacity] = useState('');
    const router = useRouter();

    useEffect(() => {
        const user = getUserDetails();
        if (user) {
            setRole(user.role);
        }
        fetchTables();
    }, []);

    const fetchTables = async () => {
        try {
            setLoading(true);
            const res = await api.get('/tables');
            setTables(res.data.data || []);
        } catch (error) {
            alert('Error fetching tables');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const freeTable = async (id) => {
        try {
            await api.patch(`/tables/${id}`, { TableStatus: 'free' });
            fetchTables();
        } catch (error) {
            alert('Failed to update table status');
        }
    };

    const handleCreate = async (e) => {
        e.preventDefault();
        try {
            await api.post('/tables', {
                TableNumber: tableNumber,
                TableCapacity: parseInt(capacity),
                TableStatus: 'free'
            });
            setTableNumber('');
            setCapacity('');
            fetchTables();
        } catch (error) {
            alert('Error creating table');
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure?')) return;
        try {
            await api.delete(`/tables/${id}`);
            fetchTables();
        } catch (error) {
            alert('Error deleting table');
        }
    };

    const createOrder = (tableId) => {
        router.push(`/order/new?tableId=${tableId}`);
    };

    if (loading) return <div className="container">Loading...</div>;

    const isAdmin = role === 'Manager' || role === 'Admin' || role === 'admin';

    return (
        <div className="container">
            <nav className="navbar">
                <Link href="/dashboard">Back to Dashboard</Link>
                <span>Tables Management</span>
            </nav>

            {isAdmin && (
                <div className="card">
                    <h3>Add Table</h3>
                    <form onSubmit={handleCreate} className="flex-row" style={{ gap: '10px', alignItems: 'flex-end' }}>
                        <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
                            <label>Table Number</label>
                            <input value={tableNumber} onChange={e => setTableNumber(e.target.value)} required placeholder="e.g. T-10" />
                        </div>
                        <div className="form-group" style={{ marginBottom: 0, flex: 1 }}>
                            <label>Capacity</label>
                            <input type="number" value={capacity} onChange={e => setCapacity(e.target.value)} required placeholder="e.g. 4" />
                        </div>
                        <button type="submit" className="btn-success">Add</button>
                    </form>
                </div>
            )}

            <h2>Tables</h2>
            <table>
                <thead>
                    <tr>
                        <th>Table Number</th>
                        <th>Capacity</th>
                        <th>Status</th>
                        <th>Action</th>
                    </tr>
                </thead>
                <tbody>
                    {tables.map(table => (
                        <tr key={table.TableID}>
                            <td>{table.TableNumber}</td>
                            <td>{table.TableCapacity}</td>
                            <td style={{ color: table.TableStatus === 'occupied' ? 'red' : 'green', fontWeight: 'bold' }}>
                                {table.TableStatus}
                            </td>
                            <td>
                                {role === 'Waiter' && table.TableStatus === 'free' && (
                                    <button onClick={() => createOrder(table.TableID)}>Create Order</button>
                                )}
                                {role === 'Cashier' && table.TableStatus === 'occupied' && (
                                    <button className="btn-danger" onClick={() => freeTable(table.TableID)}>Free Table</button>
                                )}
                                {isAdmin && (
                                    <button className="btn-danger" onClick={() => handleDelete(table.TableID)}>Delete</button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Tables;
