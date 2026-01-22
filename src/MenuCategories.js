import React, { useState, useEffect } from 'react';
import api from './api';
import Link from 'next/link';

const MenuCategories = () => {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingCategory, setEditingCategory] = useState(null);
    const [name, setName] = useState('');
    const [imagePath, setImagePath] = useState('');

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const res = await api.get('/menu-categories');
            setCategories(res.data.data || []);
        } catch (error) {
            console.error(error);
            alert('Error fetching categories');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure? Deleting a category might affect menu items.')) return;
        try {
            await api.delete(`/menu-categories/${id}`);
            fetchCategories();
        } catch (error) {
            alert('Error deleting category');
        }
    };

    const handleEdit = (cat) => {
        setEditingCategory(cat);
        setName(cat.MenuCategoryName);
        setImagePath(cat.MenuCategoryImagePath || '');
    };

    const handleCancel = () => {
        setEditingCategory(null);
        setName('');
        setImagePath('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = {
            MenuCategoryName: name,
            MenuCategoryImagePath: imagePath
        };

        try {
            if (editingCategory) {
                await api.patch(`/menu-categories/${editingCategory.MenuCategoryID}`, payload);
            } else {
                await api.post('/menu-categories', payload);
            }
            fetchCategories();
            handleCancel();
        } catch (error) {
            console.error(error);
            alert('Error saving category');
        }
    };

    if (loading) return <div className="container">Loading...</div>;

    return (
        <div className="container">
            <nav className="navbar">
                <Link href="/dashboard">Back to Dashboard</Link>
                <span>Menu Categories</span>
            </nav>

            <div className="card">
                <h3>{editingCategory ? 'Edit Category' : 'Create Category'}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Category Name</label>
                        <input
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label>Image URL (Optional)</label>
                        <input
                            value={imagePath}
                            onChange={e => setImagePath(e.target.value)}
                        />
                    </div>
                    <button type="submit" className="btn-success">
                        {editingCategory ? 'Update' : 'Create'}
                    </button>

                    {editingCategory && (
                        <button
                            type="button"
                            onClick={handleCancel}
                            style={{ marginLeft: '10px', backgroundColor: '#6c757d' }}
                        >
                            Cancel
                        </button>
                    )}
                </form>
            </div>

            <h3>Existing Categories</h3>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Name</th>
                        <th>Image</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {categories.map(cat => (
                        <tr key={cat.MenuCategoryID}>
                            <td>{cat.MenuCategoryID}</td>
                            <td>{cat.MenuCategoryName}</td>
                            <td>{cat.MenuCategoryImagePath || '-'}</td>
                            <td>
                                <button onClick={() => handleEdit(cat)} style={{ marginRight: '5px' }}>Edit</button>
                                <button className="btn-danger" onClick={() => handleDelete(cat.MenuCategoryID)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default MenuCategories;
