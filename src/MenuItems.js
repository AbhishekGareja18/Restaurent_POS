import React, { useState, useEffect } from 'react';
import api from './api';
import Link from 'next/link';

const MenuItems = () => {
    const [items, setItems] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingItem, setEditingItem] = useState(null);

    // Form state
    const [name, setName] = useState('');
    const [price, setPrice] = useState('');
    const [categoryId, setCategoryId] = useState('');

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [itemsRes, catsRes] = await Promise.all([
                api.get('/menu-items'),
                api.get('/menu-categories')
            ]);
            setItems(itemsRes.data.data || []);
            setCategories(catsRes.data.data || []);
        } catch (error) {
            alert('Error fetching data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure?')) return;
        try {
            await api.delete(`/menu-items/${id}`);
            fetchData();
        } catch (error) {
            alert('Error deleting item');
        }
    };

    const handleEdit = (item) => {
        setEditingItem(item);
        setName(item.MenuItemName);
        setPrice(item.MenuItemPrice);
        setCategoryId(item.MenuCategoryID || '');
    };

    const handleCancel = () => {
        setEditingItem(null);
        setName('');
        setPrice('');
        setCategoryId('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = {
            MenuItemName: name,
            MenuItemPrice: parseFloat(price),
            MenuCategoryID: parseInt(categoryId)
        };

        try {
            if (editingItem) {
                await api.patch(`/menu-items/${editingItem.MenuItemID}`, payload);
            } else {
                await api.post('/menu-items', payload);
            }
            fetchData();
            handleCancel();
        } catch (error) {
            alert('Error saving item: ' + (error.response?.data?.message || error.message));
            console.error(error);
        }
    };

    if (loading) return <div className="container">Loading...</div>;

    return (
        <div className="container">
            <nav className="navbar">
                <Link href="/dashboard">Back to Dashboard</Link>
                <span>Menu Management</span>
            </nav>

            <div className="card">
                <h3>{editingItem ? 'Edit Item' : 'Add New Item'}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Name</label>
                        <input value={name} onChange={e => setName(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Price</label>
                        <input type="number" step="0.01" value={price} onChange={e => setPrice(e.target.value)} required />
                    </div>
                    <div className="form-group">
                        <label>Category</label>
                        <select value={categoryId} onChange={e => setCategoryId(e.target.value)} required>
                            <option value="">Select Category</option>
                            {categories.map(cat => (
                                <option key={cat.MenuCategoryID} value={cat.MenuCategoryID}>
                                    {cat.MenuCategoryName}
                                </option>
                            ))}
                        </select>
                    </div>
                    <button type="submit" className="btn-success">{editingItem ? 'Update' : 'Create'}</button>
                    {editingItem && <button type="button" onClick={handleCancel} style={{ marginLeft: '10px', backgroundColor: '#6c757d' }}>Cancel</button>}
                </form>
            </div>

            <h3>Existing Items</h3>
            <table>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Price</th>
                        <th>Category ID</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {items.map(item => (
                        <tr key={item.MenuItemID}>
                            <td>{item.MenuItemName}</td>
                            <td>${item.MenuItemPrice}</td>
                            <td>{item.MenuCategoryID}</td>
                            <td>
                                <button onClick={() => handleEdit(item)} style={{ marginRight: '5px' }}>Edit</button>
                                <button className="btn-danger" onClick={() => handleDelete(item.MenuItemID)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default MenuItems;
