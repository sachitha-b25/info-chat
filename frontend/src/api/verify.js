const BASE_URL = "http://127.0.0.1:8000";

/**
 * Verify information using the backend API
 * @param {string} text - The text content to verify
 * @returns {Promise<Object>} Verification response data
 */
export async function verifyInformation(text) {
  try {
    console.log('API Call - Sending request:', { text });
    
    const res = await fetch(`${BASE_URL}/api/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        headline: "",
        text,
        url: "",
      }),
    });

    console.log('API Call - Response status:', res.status);

    if (!res.ok) {
      const errorData = await res.json().catch(() => ({}));
      throw new Error(errorData.detail || `Request failed with status ${res.status}`);
    }

    const data = await res.json();
    console.log('API Call - Response data:', data);
    return data;
  } catch (error) {
    // Re-throw with better error message
    if (error.message.includes('Failed to fetch')) {
      throw new Error('Unable to connect to verification service. Please ensure the backend is running.');
    }
    throw error;
  }
}

// Legacy export for backward compatibility
export const verifyContent = verifyInformation;
