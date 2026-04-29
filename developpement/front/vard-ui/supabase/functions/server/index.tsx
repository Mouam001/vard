import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js@2";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY')!;

const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization", "apikey"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-08e66ca4/health", (c) => {
  return c.json({ status: "ok" });
});

// ==================== AUTHENTICATION ROUTES ====================

/**
 * POST /signup - Create new user account
 * Body: { name: string, email: string, password: string }
 */
app.post("/make-server-08e66ca4/auth/signup", async (c) => {
  try {
    const { name, email, password } = await c.req.json();

    if (!name || !email || !password) {
      return c.json({ error: "Missing required fields: name, email, password" }, 400);
    }

    // Create user with Supabase Auth
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      user_metadata: { name },
      // Automatically confirm the user's email since an email server hasn't been configured
      email_confirm: true
    });

    if (authError) {
      console.error("Signup error during user creation:", authError);
      return c.json({ error: authError.message }, 400);
    }

    // Store additional user data in kv_store
    await kv.set(`user:${authData.user.id}`, {
      id: authData.user.id,
      email: authData.user.email,
      name,
      createdAt: new Date().toISOString(),
    });

    // Sign in the newly created user to get a session token
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
    const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (signInError) {
      console.error("Signup error during auto sign-in:", signInError);
      // User was created but auto sign-in failed, return success anyway
      return c.json({
        success: true,
        user: {
          id: authData.user.id,
          email: authData.user.email,
          name,
        }
      });
    }

    return c.json({
      success: true,
      access_token: signInData.session.access_token,
      refresh_token: signInData.session.refresh_token,
      user: {
        id: authData.user.id,
        email: authData.user.email,
        name,
      }
    });
  } catch (error) {
    console.error("Signup error:", error);
    return c.json({ error: "Internal server error during signup" }, 500);
  }
});

/**
 * POST /signin - Sign in existing user
 * Body: { email: string, password: string }
 * Returns: { access_token, user }
 */
app.post("/make-server-08e66ca4/auth/signin", async (c) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: "Missing required fields: email, password" }, 400);
    }

    // Create a temporary client for sign-in
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("Sign-in error during authentication:", error);
      return c.json({ error: error.message }, 401);
    }

    // Get user metadata from kv_store
    const userData = await kv.get(`user:${data.user.id}`);

    return c.json({
      success: true,
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      user: userData || {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name || "User",
      }
    });
  } catch (error) {
    console.error("Sign-in error:", error);
    return c.json({ error: "Internal server error during sign-in" }, 500);
  }
});

/**
 * POST /login - Sign in existing user (alias for signin)
 * Body: { email: string, password: string }
 * Returns: { access_token, user }
 */
app.post("/make-server-08e66ca4/auth/login", async (c) => {
  try {
    const { email, password } = await c.req.json();

    if (!email || !password) {
      return c.json({ error: "Missing required fields: email, password" }, 400);
    }

    // Create a temporary client for sign-in
    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false }
    });
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("Sign-in error during authentication:", error);
      return c.json({ error: error.message }, 401);
    }

    // Get user metadata from kv_store
    const userData = await kv.get(`user:${data.user.id}`);

    return c.json({
      success: true,
      access_token: data.session.access_token,
      refresh_token: data.session.refresh_token,
      user: userData || {
        id: data.user.id,
        email: data.user.email,
        name: data.user.user_metadata?.name || "User",
      }
    });
  } catch (error) {
    console.error("Sign-in error:", error);
    return c.json({ error: "Internal server error during sign-in" }, 500);
  }
});

/**
 * GET /me - Get current authenticated user
 * Headers: Authorization: Bearer <access_token>
 */
app.get("/make-server-08e66ca4/auth/me", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: "Unauthorized - No access token provided" }, 401);
    }

    // Use admin client to verify the user's token
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(accessToken);

    if (error || !user) {
      console.error("Authorization error while fetching user info:", error);
      return c.json({ error: "Unauthorized - Invalid token" }, 401);
    }

    // Get user metadata from kv_store
    const userData = await kv.get(`user:${user.id}`);

    return c.json({
      success: true,
      user: userData || {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || "User",
      }
    });
  } catch (error) {
    console.error("Error fetching user info:", error);
    return c.json({ error: "Internal server error while fetching user info" }, 500);
  }
});

/**
 * POST /signout - Sign out user
 * Headers: Authorization: Bearer <access_token>
 */
app.post("/make-server-08e66ca4/auth/signout", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: "No access token provided" }, 401);
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey, {
      auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      global: { headers: { Authorization: `Bearer ${accessToken}` } }
    });

    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Sign-out error:", error);
      return c.json({ error: error.message }, 400);
    }

    return c.json({ success: true });
  } catch (error) {
    console.error("Sign-out error:", error);
    return c.json({ error: "Internal server error during sign-out" }, 500);
  }
});

/**
 * GET /session - Get current user session
 * Headers: Authorization: Bearer <access_token>
 */
app.get("/make-server-08e66ca4/auth/session", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ user: null });
    }

    // Use admin client to verify the user's token
    const { data: { user }, error } = await supabaseAdmin.auth.getUser(accessToken);

    if (error || !user) {
      console.error("❌ Session validation error:", error);
      return c.json({ user: null });
    }

    // Get user metadata from kv_store
    const userData = await kv.get(`user:${user.id}`);

    console.log(`✅ Session validated for user: ${user.email}`);
    return c.json({
      user: userData || {
        id: user.id,
        email: user.email,
        name: user.user_metadata?.name || "User",
      }
    });
  } catch (error) {
    console.error("❌ Session retrieval error:", error);
    return c.json({ user: null });
  }
});

// ==================== DPE DIAGNOSTICS ROUTES ====================

/**
 * POST /dpe/save - Save a DPE diagnostic
 * Headers: Authorization: Bearer <access_token>
 * Body: { dpeResult, buildingInfo }
 */
app.post("/make-server-08e66ca4/dpe/save", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: "Unauthorized - No access token provided" }, 401);
    }

    // Use admin client to verify the user's token
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);

    if (authError || !user) {
      console.error("Authorization error while saving DPE diagnostic:", authError);
      return c.json({ 
        error: "Unauthorized - Invalid token",
        code: 401,
        message: authError?.message || "Invalid JWT"
      }, 401);
    }

    const { dpeResult, buildingInfo } = await c.req.json();

    if (!dpeResult || !buildingInfo) {
      return c.json({ error: "Missing required fields: dpeResult, buildingInfo" }, 400);
    }

    // Create diagnostic record
    const diagnosticId = `dpe:${user.id}:${Date.now()}`;
    const diagnostic = {
      id: diagnosticId,
      userId: user.id,
      dpeResult,
      buildingInfo,
      createdAt: new Date().toISOString(),
    };

    // Save to kv_store
    await kv.set(diagnosticId, diagnostic);

    // Also save to user's diagnostic list
    const userDiagnosticsKey = `user_diagnostics:${user.id}`;
    const existingDiagnostics = (await kv.get(userDiagnosticsKey)) || [];
    existingDiagnostics.push(diagnosticId);
    await kv.set(userDiagnosticsKey, existingDiagnostics);

    console.log(`✅ DPE diagnostic saved successfully for user ${user.email}:`, diagnosticId);
    return c.json({ success: true, diagnosticId });
  } catch (error) {
    console.error("Error saving DPE diagnostic:", error);
    return c.json({ error: "Internal server error while saving diagnostic" }, 500);
  }
});

/**
 * GET /dpe/history - Get user's DPE diagnostics history
 * Headers: Authorization: Bearer <access_token>
 */
app.get("/make-server-08e66ca4/dpe/history", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: "Unauthorized - No access token provided" }, 401);
    }

    // Use admin client to verify the user's token
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);

    if (authError || !user) {
      console.error("Authorization error while fetching DPE history:", authError);
      return c.json({ error: "Unauthorized - Invalid token" }, 401);
    }

    // Get user's diagnostic IDs
    const userDiagnosticsKey = `user_diagnostics:${user.id}`;
    const diagnosticIds = (await kv.get(userDiagnosticsKey)) || [];

    // Fetch all diagnostics
    const diagnostics = await kv.mget(diagnosticIds);

    console.log(`✅ Fetched ${diagnostics.length} diagnostics for user ${user.email}`);
    return c.json({ 
      success: true, 
      diagnostics: diagnostics.sort((a: any, b: any) => 
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
    });
  } catch (error) {
    console.error("Error fetching DPE history:", error);
    return c.json({ error: "Internal server error while fetching history" }, 500);
  }
});

/**
 * DELETE /dpe/:id - Delete a specific DPE diagnostic
 * Headers: Authorization: Bearer <access_token>
 */
app.delete("/make-server-08e66ca4/dpe/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];
    
    if (!accessToken) {
      return c.json({ error: "Unauthorized - No access token provided" }, 401);
    }

    // Use admin client to verify the user's token
    const { data: { user }, error: authError } = await supabaseAdmin.auth.getUser(accessToken);

    if (authError || !user) {
      console.error("Authorization error while deleting DPE diagnostic:", authError);
      return c.json({ error: "Unauthorized - Invalid token" }, 401);
    }

    const diagnosticId = c.req.param('id');

    // Verify ownership
    const diagnostic = await kv.get(diagnosticId);
    if (!diagnostic || diagnostic.userId !== user.id) {
      return c.json({ error: "Diagnostic not found or unauthorized" }, 404);
    }

    // Delete diagnostic
    await kv.del(diagnosticId);

    // Remove from user's list
    const userDiagnosticsKey = `user_diagnostics:${user.id}`;
    const diagnosticIds = (await kv.get(userDiagnosticsKey)) || [];
    const updatedIds = diagnosticIds.filter((id: string) => id !== diagnosticId);
    await kv.set(userDiagnosticsKey, updatedIds);

    console.log(`✅ DPE diagnostic deleted successfully for user ${user.email}:`, diagnosticId);
    return c.json({ success: true });
  } catch (error) {
    console.error("Error deleting DPE diagnostic:", error);
    return c.json({ error: "Internal server error while deleting diagnostic" }, 500);
  }
});

Deno.serve(app.fetch);