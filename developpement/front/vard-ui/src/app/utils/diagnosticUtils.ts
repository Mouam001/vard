import { projectId, publicAnonKey } from "/utils/supabase/info";
import type { DPEResult } from "../types/dpe";

interface BuildingInfo {
  type: string;
  annee: number;
  departement: string;
  address?: string;
  city?: string;
}

/**
 * Save DPE diagnostic to backend
 * @param dpeResult - The DPE result object
 * @param buildingInfo - Building information
 * @returns true if saved successfully, false otherwise
 */
export const saveDPEToBackend = async (
  dpeResult: DPEResult,
  buildingInfo: BuildingInfo
): Promise<boolean> => {
  try {
    // Use the correct localStorage key that matches AuthContext
    const accessToken = localStorage.getItem("dpe_access_token");
    
    if (!accessToken) {
      console.error("❌ Error saving diagnostic to backend: No access token found");
      console.warn("ℹ️ Please log in to save diagnostics to the server");
      return false;
    }

    console.log("📤 Sending diagnostic save request to backend...");
    const response = await fetch(
      `https://${projectId}.supabase.co/functions/v1/make-server-08e66ca4/dpe/save`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "apikey": publicAnonKey, // Required by Supabase Gateway
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          dpeResult,
          buildingInfo,
        }),
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: "Unknown error" }));
      
      // Handle JWT expiration or invalid token
      if (response.status === 401) {
        console.error("❌ Error saving diagnostic to backend: Authentication failed - Token may be expired or invalid", {
          status: response.status,
          error: errorData,
        });
        
        // Clear invalid token to trigger re-auth flow
        localStorage.removeItem("dpe_access_token");
        localStorage.removeItem("dpe_user");
        
        // Suggest user to re-login
        console.warn("⚠️ Session expired - Please log in again to save diagnostics to the server");
        return false;
      }
      
      console.error("❌ Error saving diagnostic to backend: Server responded with error", {
        status: response.status,
        statusText: response.statusText,
        error: errorData,
      });
      return false;
    }

    const data = await response.json();
    console.log("✅ Diagnostic saved successfully to backend", { diagnosticId: data.diagnosticId });
    return true;
  } catch (error) {
    console.error("❌ Error saving diagnostic to backend: Network or request error", error);
    return false;
  }
};