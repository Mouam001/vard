import { createClient } from '@supabase/supabase-js';

// Get project configuration
const projectId = "nupcrvzclrntovlpesyr";
const publicAnonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im51cGNydnpjbHJudG92bHBlc3lyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzIwMjgxNzUsImV4cCI6MjA4NzYwNDE3NX0.ZW1JKMs2ULQruT856dtvJgBbIQJkwWAlSSleyiK1ias";

// Initialize Supabase client
const supabaseUrl = `https://${projectId}.supabase.co`;
export const supabase = createClient(supabaseUrl, publicAnonKey);

// API base URL
export const API_URL = `https://${projectId}.supabase.co/functions/v1/make-server-08e66ca4`;

// Helper function to make authenticated requests
export async function fetchAPI(
  endpoint: string,
  options: RequestInit = {}
): Promise<Response> {
  const token = localStorage.getItem('dpe_access_token');
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    'apikey': publicAnonKey, // Required by Supabase Gateway to identify the project
    ...options.headers,
  };

  // Use user token if available, otherwise use anon key for public routes
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    console.log(`🔐 Making authenticated request to ${endpoint}`);
    console.log(`🎫 Token preview: ${token.substring(0, 20)}...`);
  } else {
    headers['Authorization'] = `Bearer ${publicAnonKey}`;
    console.log(`🔓 Making public request to ${endpoint}`);
  }

  try {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });

    // Log response status
    if (!response.ok) {
      console.error(`❌ Request to ${endpoint} failed:`, {
        status: response.status,
        statusText: response.statusText,
      });
      
      // If token is invalid (401), clear it
      if (response.status === 401 && token) {
        console.warn(`⚠️ Token appears invalid (401), clearing stored credentials`);
        localStorage.removeItem('dpe_access_token');
        localStorage.removeItem('dpe_user');
      }
    } else {
      console.log(`✅ Request to ${endpoint} succeeded:`, response.status);
    }

    return response;
  } catch (error) {
    console.error(`💥 Network error for ${endpoint}:`, error);
    throw error;
  }
}