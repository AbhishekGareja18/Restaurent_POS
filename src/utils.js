export const getUserDetails = () => {
    const token = localStorage.getItem('token');
    if (!token) return null;

    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
        const jsonPayload = decodeURIComponent(atob(base64).split('').map(function (c) {
            return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
        }).join(''));

        const decoded = JSON.parse(jsonPayload);
        const data = decoded.data || decoded; // Handle nested data object

        let role = data.role || data.Role || data.UserRole || data['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'] || 'Unknown';

        // Normalize to Title Case
        if (role && typeof role === 'string') {
            role = role.charAt(0).toUpperCase() + role.slice(1).toLowerCase();
        }

        return {
            role,
            username: data.sub || data.unique_name || data.UserName || 'User',
            restaurantId: data.RestaurantID,
            userId: data.UserID
        };
    } catch (error) {
        console.error("Token decode error:", error);
        return null;
    }
};
