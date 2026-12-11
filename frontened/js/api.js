const API_BASE_URL = "https://skillvexa-6am8.onrender.com";

async function apiRequest(endpoint, options = {}) {
    const token = localStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json",
        ...(options.headers || {})
    };

    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        ...options,
        headers
    });

    if (!response.ok) {
        let errorMessage = `Request failed with status ${response.status}`;

        try {
            const errorData = await response.json();
            errorMessage = errorData.message || errorMessage;
        } catch (error) {
            // Response was not JSON
        }

        throw new Error(errorMessage);
    }

    // Handle empty responses such as 204 No Content
    if (response.status === 204) {
        return null;
    }

    const contentType = response.headers.get("content-type");

    // If response has no content, don't try to parse JSON
    if (!contentType || !contentType.includes("application/json")) {
        return null;
    }

    return response.json();
}