import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import { createClient } from "npm:@supabase/supabase-js";
import * as kv from "./kv_store.tsx";

const app = new Hono();

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-32ac272a/health", (c) => {
  return c.json({ status: "ok" });
});

// User signup endpoint
app.post("/make-server-32ac272a/signup", async (c) => {
  try {
    const body = await c.req.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return c.json({ error: "Email and password are required" }, 400);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      user_metadata: { name: name || '' },
      // Automatically confirm the user's email since an email server hasn't been configured.
      email_confirm: true
    });

    if (error) {
      console.log(`Signup error for ${email}: ${error.message}`);
      return c.json({ error: error.message }, 400);
    }

    console.log(`User created successfully: ${email}`);
    return c.json({ user: data.user });
  } catch (error) {
    console.log(`Error during signup: ${error}`);
    return c.json({ error: "Signup failed" }, 500);
  }
});

// Get authenticated user endpoint
app.get("/make-server-32ac272a/user", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];

    if (!accessToken) {
      return c.json({ error: "No authorization token provided" }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: { user }, error } = await supabase.auth.getUser(accessToken);

    if (error || !user) {
      return c.json({ error: "Invalid or expired token" }, 401);
    }

    return c.json({ user });
  } catch (error) {
    console.log(`Error getting user: ${error}`);
    return c.json({ error: "Failed to get user" }, 500);
  }
});

// Create ticket endpoint
app.post("/make-server-32ac272a/tickets", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];

    if (!accessToken) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: "Unauthorized - invalid token" }, 401);
    }

    const body = await c.req.json();
    const { title, description, serviceType, requestorName, requestorType, priority, source, assignedStaff } = body;

    if (!title) {
      return c.json({ error: "Title is required" }, 400);
    }

    const ticketId = crypto.randomUUID();
    const ticket = {
      id: ticketId,
      title,
      description: description || '',
      serviceType: serviceType || 'General Request',
      requestorName: requestorName || user.user_metadata?.name || user.email,
      requestorType: requestorType || 'student',
      priority: priority || 'medium',
      status: 'open',
      source: source || 'admin-created',
      assignedStaff: assignedStaff || 'Unassigned',
      userId: user.id,
      userName: user.user_metadata?.name || user.email,
      createdAt: new Date().toISOString(),
      queueNumber: await getNextQueueNumber()
    };

    await kv.set(`ticket:${ticketId}`, ticket);
    await kv.set(`ticket:queue:${ticket.queueNumber}`, ticketId);

    console.log(`Ticket created: ${ticketId} by user ${user.email}`);
    return c.json({ ticket });
  } catch (error) {
    console.log(`Error creating ticket: ${error}`);
    return c.json({ error: "Failed to create ticket" }, 500);
  }
});

// Get all tickets endpoint
app.get("/make-server-32ac272a/tickets", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];

    if (!accessToken) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: "Unauthorized - invalid token" }, 401);
    }

    const tickets = await kv.getByPrefix('ticket:');
    const ticketList = tickets
      .filter(t => !t.key.includes('queue:'))
      .map(t => t.value)
      .sort((a: any, b: any) => a.queueNumber - b.queueNumber);

    return c.json({ tickets: ticketList });
  } catch (error) {
    console.log(`Error getting tickets: ${error}`);
    return c.json({ error: "Failed to get tickets" }, 500);
  }
});

// Update ticket status endpoint
app.put("/make-server-32ac272a/tickets/:id", async (c) => {
  try {
    const accessToken = c.req.header('Authorization')?.split(' ')[1];

    if (!accessToken) {
      return c.json({ error: "Unauthorized" }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!,
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser(accessToken);

    if (authError || !user) {
      return c.json({ error: "Unauthorized - invalid token" }, 401);
    }

    const ticketId = c.req.param('id');
    const body = await c.req.json();
    const { status } = body;

    const existingTicket = await kv.get(`ticket:${ticketId}`);
    if (!existingTicket) {
      return c.json({ error: "Ticket not found" }, 404);
    }

    const updatedTicket = {
      ...existingTicket,
      status,
      updatedAt: new Date().toISOString()
    };

    await kv.set(`ticket:${ticketId}`, updatedTicket);

    console.log(`Ticket ${ticketId} status updated to ${status} by user ${user.email}`);
    return c.json({ ticket: updatedTicket });
  } catch (error) {
    console.log(`Error updating ticket: ${error}`);
    return c.json({ error: "Failed to update ticket" }, 500);
  }
});

async function getNextQueueNumber() {
  const tickets = await kv.getByPrefix('ticket:queue:');
  return tickets.length + 1;
}

Deno.serve(app.fetch);