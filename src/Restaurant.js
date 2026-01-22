import React, { useState, useEffect } from 'react';
import api from './api';
import Link from 'next/link';

const Restaurant = () => {
    const [restaurant, setRestaurant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [name, setName] = useState('');
    // Assuming address/phone might be there but doc only showed RestaurantName in PATCH body {RestaurantName}.
    // Let's stick to what's in the doc: PATCH /restaurants/:id { RestaurantName }

    useEffect(() => {
        fetchRestaurant();
    }, []);

    const fetchRestaurant = async () => {
        try {
            setLoading(true);
            // GET /restaurants returns "manager's restaurant" (list or object? "Get manager's restaurant" single?)
            // The doc says "Get manager's restaurant", usually implies one if 1:1. 
            // If it returns a list, we pick the first one. 
            const res = await api.get('/restaurants');
            let data = res.data.data;
            if (Array.isArray(data)) {
                data = data[0];
            }
            setRestaurant(data);
            if (data) setName(data.RestaurantName);
        } catch (error) {
            console.error(error);
            alert('Error fetching restaurant details');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!restaurant) return;

        try {
            await api.patch(`/restaurants/${restaurant.RestaurantID}`, { RestaurantName: name });
            alert('Restaurant updated successfully');
            fetchRestaurant();
        } catch (error) {
            console.error(error);
            alert('Error updating restaurant');
        }
    };

    if (loading) return <div className="container">Loading...</div>;

    if (!restaurant) return (
        <div className="container">
            <nav className="navbar"><Link href="/dashboard">Back to Dashboard</Link></nav>
            <p>No restaurant found for this user.</p>
        </div>
    );

    return (
        <div className="container">
            <nav className="navbar">
                <Link href="/dashboard">Back to Dashboard</Link>
                <span>Restaurant Settings</span>
            </nav>

            <div className="card">
                <h3>Update Details</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Restaurant Name</label>
                        <input
                            value={name}
                            onChange={e => setName(e.target.value)}
                            required
                        />
                    </div>
                    <button type="submit" className="btn-success">Save Changes</button>
                </form>
            </div>

            <div className="card" style={{ marginTop: '20px', background: '#f8f9fa' }}>
                <h4>Details</h4>
                <p><strong>ID:</strong> {restaurant.RestaurantID}</p>
                <p><strong>Name:</strong> {restaurant.RestaurantName}</p>
                {/* Add other fields here if the API returns them */}
            </div>
        </div>
    );
};

export default Restaurant;
