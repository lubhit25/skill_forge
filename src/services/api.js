
const API_URL = "http://localhost:5000";

// Fetch users
export const getUsers = async () => {
    const response = await fetch(`${API_URL}/api/users`);

    if (!response.ok) {
        throw new Error("Failed to fetch users");
    }

    return await response.json();
};

// User Signup
export const registerUser = async (userData) => {
    const response = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Registration failed");
    }

    return data;
};

// User Login
export const loginUser = async (userData) => {
    const response = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(userData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Login failed");
    }

    return data;
};
