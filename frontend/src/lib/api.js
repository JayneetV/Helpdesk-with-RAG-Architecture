export const API_URL = 'http://127.0.0.1:8000/api';

const getAuthHeaders = () => {
    const token = localStorage.getItem('token');
    return token ? { 'Authorization': `Bearer ${token}` } : {};
};

// Custom fetch wrapper to handle token refreshing automatically
const fetchWithAuth = async (endpoint, options = {}) => {
    const headers = {
        ...(options.headers || {}),
        ...getAuthHeaders()
    };

    let res = await fetch(`${API_URL}${endpoint}`, { ...options, headers });

    // If unauthorized (token expired), try to use the refresh token
    if (res.status === 401) {
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
            try {
                const refreshRes = await fetch(`${API_URL}/auth/refresh/`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ refresh: refreshToken })
                });

                if (refreshRes.ok) {
                    const data = await refreshRes.json();

                    // Save the new access token
                    localStorage.setItem('token', data.access);

                    // Retry the original request with the brand new token
                    const newHeaders = {
                        ...(options.headers || {}),
                        'Authorization': `Bearer ${data.access}`
                    };
                    res = await fetch(`${API_URL}${endpoint}`, { ...options, headers: newHeaders });
                } else {
                    // Refresh token is also expired or invalid. Force log out.
                    localStorage.removeItem('token');
                    localStorage.removeItem('refreshToken');
                    window.location.reload();
                }
            } catch (err) {
                console.error("Token refresh failed", err);
                localStorage.removeItem('token');
                localStorage.removeItem('refreshToken');
                window.location.reload();
            }
        } else {
            window.location.reload();
        }
    }

    if (!res.ok) {
        throw new Error(`API error: ${res.status}`);
    }

    // DELETE requests usually return 204 No Content, which breaks .json()
    if (res.status === 204) {
        return null;
    }

    return res.json();
};

export const fetchTickets = () => fetchWithAuth('/tickets/');

export const createTicket = (ticket) => fetchWithAuth('/tickets/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(ticket)
});

export const fetchArticles = () => fetchWithAuth('/articles/');

export const createArticle = (article) => fetchWithAuth('/articles/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(article)
});

export const updateArticle = (id, article) => fetchWithAuth(`/articles/${id}/`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(article)
});

export const deleteArticle = (id) => fetchWithAuth(`/articles/${id}/`, {
    method: 'DELETE'
});

export const sendChatMessage = (messages) => fetchWithAuth('/chat/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages })
});
