// API Configuration
// Use environment variable for API base URL, fallback to localhost for development
// Note: NEXT_PUBLIC_* variables are replaced at build time by Next.js
export const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001";

// Define your API endpoints here as needed
// Example:
// export const API_ENDPOINTS = {
//   USERS: `${API_BASE_URL}/api/users`,
//   AUTH: `${API_BASE_URL}/api/auth`,
// };
