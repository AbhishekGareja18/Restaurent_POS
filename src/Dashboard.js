import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { getUserDetails } from './utils';

const Dashboard = () => {
    const [role, setRole] = useState('');
    const [username, setUsername] = useState('');
    const router = useRouter();

    useEffect(() => {
        const user = getUserDetails();
        if (!user) {
            router.push('/');
            return;
        }
        setRole(user.role);
        setUsername(user.username);
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        router.push('/');
    };

    return (
        <div className="container">
            <nav className="navbar">
                <span style={{ fontWeight: 'bold' }}>Restaurant POS</span>
                <div>
                    <span>{username} ({role}) </span>
                    <button onClick={handleLogout}>Logout</button>
                </div>
            </nav>

            <h1>Dashboard</h1>
            <p>Welcome, {role}!</p>

            <div className="card">
                <h3>Menu</h3>
                <ul style={{ listStyle: 'none', padding: 0 }}>

                    {/* Manager/Admin Links */}
                    {(role === 'Manager' || role === 'Admin' || role === 'admin') && (
                        <>
                            <li><Link href="/users">Manage Users</Link></li>
                            <li><Link href="/categories">Manage Menu Categories</Link></li>
                            <li><Link href="/menu">Manage Menu Items</Link></li>
                            <li><Link href="/tables">Manage Tables</Link></li>
                            <li><Link href="/restaurant">Restaurant Settings</Link></li>
                            <li><Link href="/orders">Manage Orders</Link></li>
                        </>
                    )}

                    {/* Waiter Links */}
                    {role === 'Waiter' && (
                        <>
                            <li><Link href="/tables">View Tables (Create Order)</Link></li>
                            <li><Link href="/orders">View Orders</Link></li>
                        </>
                    )}

                    {/* Chef Links */}
                    {role === 'Chef' && (
                        <li><Link href="/orders">Kitchen View (Orders)</Link></li>
                    )}

                    {/* Cashier Links */}
                    {role === 'Cashier' && (
                        <>
                            <li><Link href="/orders">Billing (Orders)</Link></li>
                            <li><Link href="/tables">Table Status</Link></li>
                        </>
                    )}

                </ul>
            </div>
        </div>
    );
};

export default Dashboard;
