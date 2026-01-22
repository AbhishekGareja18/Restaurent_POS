const axios = require('axios');

async function testLogin() {
    try {
        const response = await axios.post('https://resback.sampaarsh.cloud/users/login', {
            UserName: '23010101086',
            Password: '23010101086@201'
        });

        console.log("Status:", response.status);
        const token = response.data.data.token;
        console.log("Token:", token);

        if (token) {
            const parts = token.split('.');
            if (parts.length === 3) {
                const payload = Buffer.from(parts[1], 'base64').toString('utf8');
                console.log("Decoded Payload:", payload);
                const decoded = JSON.parse(payload);
                console.log("Keys:", Object.keys(decoded));
            }
        }
    } catch (error) {
        console.error("Error:", error.message);
        if (error.response) {
            console.error("Response Data:", error.response.data);
        }
    }
}

testLogin();
