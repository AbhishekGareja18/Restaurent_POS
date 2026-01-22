import React, { useState, useEffect } from 'react';
import api from './api';
import Link from 'next/link';
import { getUserDetails } from './utils';

const Users = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [editingUser, setEditingUser] = useState(null);
    const [currentUser, setCurrentUser] = useState(null);

    // Form state
    const [userName, setUserName] = useState('');
    const [password, setPassword] = useState('');
    const [userRole, setUserRole] = useState('waiter');

    // For password update
    const [newPassword, setNewPassword] = useState('');
    const [passwordUpdateId, setPasswordUpdateId] = useState(null);

    useEffect(() => {
        const user = getUserDetails();
        setCurrentUser(user);
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const res = await api.get('/users');
            setUsers(res.data.data || []);
        } catch (error) {
            console.error(error);
            alert('Error fetching users');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        if (!confirm('Are you sure you want to delete this user?')) return;
        try {
            await api.delete(`/users/${id}`);
            fetchUsers();
        } catch (error) {
            alert('Error deleting user');
        }
    };

    const handleEdit = (user) => {
        setEditingUser(user);
        setUserName(user.UserName);
        setUserRole(user.UserRole);
        setPassword('');
        setPasswordUpdateId(null);
    };

    const handleCancel = () => {
        setEditingUser(null);
        setUserName('');
        setPassword('');
        setUserRole('waiter');
        setPasswordUpdateId(null);
        setNewPassword('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const payload = {
            UserName: userName,
            UserRole: userRole
        };

        // Only include password for create
        if (!editingUser) {
            payload.Password = password;
            // Include RestaurantID from current logged in user
            if (currentUser && currentUser.restaurantId) {
                payload.RestaurantID = currentUser.restaurantId;
            }
        }

        try {
            if (editingUser) {
                await api.patch(`/users/${editingUser.UserID}`, payload);
            } else {
                // Create user
                await api.post('/users', payload);
            }
            fetchUsers();
            handleCancel();
        } catch (error) {
            console.error(error);
            const msg = error.response?.data?.message || error.message;
            alert('Error saving user: ' + msg);
        }
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        if (!passwordUpdateId) return;
        try {
            await api.post(`/users/updatePassword/${passwordUpdateId}`, { Password: newPassword });
            alert('Password updated');
            setNewPassword('');
            setPasswordUpdateId(null);
        } catch (error) {
            alert('Error updating password');
        }
    };

    if (loading) return <div className="container">Loading...</div>;

    return (
        <div className="container">
            <nav className="navbar">
                <Link href="/dashboard">Back to Dashboard</Link>
                <span>User Management (Admin)</span>
            </nav>

            <div className="card">
                <h3>{editingUser ? 'Edit User' : 'Create New User'}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Username</label>
                        <input
                            value={userName}
                            onChange={e => setUserName(e.target.value)}
                            required
                        />
                    </div>

                    {!editingUser && (
                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                required={!editingUser}
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Role</label>
                        <select value={userRole} onChange={e => setUserRole(e.target.value)}>
                            <option value="manager">Manager</option>
                            <option value="waiter">Waiter</option>
                            <option value="chef">Chef</option>
                            <option value="cashier">Cashier</option>
                            <option value="admin">Admin</option>
                        </select>
                    </div>

                    <button type="submit" className="btn-success">
                        {editingUser ? 'Update User' : 'Create User'}
                    </button>

                    {editingUser && (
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

            {/* Password Update Modal/Area */}
            {passwordUpdateId && (
                <div className="card" style={{ borderColor: '#ffc107' }}>
                    <h4>Change Password for User ID: {passwordUpdateId}</h4>
                    <form onSubmit={handleUpdatePassword}>
                        <div className="form-group">
                            <label>New Password</label>
                            <input type="password" value={newPassword} onChange={e => setNewPassword(e.target.value)} required />
                        </div>
                        <button type="submit">Update Password</button>
                        <button type="button" onClick={() => setPasswordUpdateId(null)} style={{ marginLeft: '10px', backgroundColor: '#6c757d' }}>Cancel</button>
                    </form>
                </div>
            )}

            <h3>Existing Users</h3>
            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Username</th>
                        <th>Role</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user.UserID}>
                            <td>{user.UserID}</td>
                            <td>{user.UserName}</td>
                            <td>{user.UserRole}</td>
                            <td>
                                <button onClick={() => handleEdit(user)} style={{ marginRight: '5px' }}>Edit</button>
                                <button onClick={() => setPasswordUpdateId(user.UserID)} style={{ marginRight: '5px', backgroundColor: '#ffc107', color: 'black' }}>Change Pass</button>
                                <button className="btn-danger" onClick={() => handleDelete(user.UserID)}>Delete</button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default Users;
