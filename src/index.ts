import { eq } from "drizzle-orm";
import { db } from "./db/db";
import { todosTable } from "./db/schema";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function jsonResponse(body: unknown, status = 200) {
  return Response.json(body, {
    status,
    headers: corsHeaders,
  });
}

const server = Bun.serve({
  port: 8000,
  routes: {
    "/": new Response(
      JSON.stringify({ message: "you are accessing our todos API" }),
      { headers: { "Content-Type": "application/json", ...corsHeaders } },
    ),

    "/api/todos": {
      OPTIONS: () => new Response(null, { status: 204, headers: corsHeaders }),
      GET: async () => {
        const todos = await db.select().from(todosTable);
        return jsonResponse({
          message: "Get todos is success",
          data: todos,
        });
      },
      POST: async (req) => {
        const body = (await req.json()) as {
          title?: string;
          content?: string;
        };

        if (!body.title?.trim() || !body.content?.trim()) {
          return jsonResponse(
            { message: "Title and content cannot be empty" },
            400,
          );
        }

        const [newTodo] = await db
          .insert(todosTable)
          .values({
            title: body.title.trim(),
            content: body.content.trim(),
          })
          .returning();

        return jsonResponse(
          {
            message: "Create todo is success",
            data: newTodo,
          },
          201,
        );
      },
    },

    "/api/todos/:id": {
      OPTIONS: () => new Response(null, { status: 204, headers: corsHeaders }),
      GET: async (req) => {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
          return jsonResponse({ message: "Invalid id" }, 400);
        }

        const [todo] = await db
          .select()
          .from(todosTable)
          .where(eq(todosTable.id, id));

        if (!todo) {
          return jsonResponse({ message: "Todo id not found" }, 404);
        }

        return jsonResponse({
          message: "Get todo by id is success",
          data: todo,
        });
      },
    },

    "/api/todos/:id/complete": {
      OPTIONS: () => new Response(null, { status: 204, headers: corsHeaders }),
      POST: async (req) => {
        const id = Number(req.params.id);
        if (Number.isNaN(id)) {
          return jsonResponse({ message: "Invalid id" }, 400);
        }

        const [completedTodo] = await db
          .update(todosTable)
          .set({ completed: true })
          .where(eq(todosTable.id, id))
          .returning();

        if (!completedTodo) {
          return jsonResponse({ message: "Todo id not found" }, 404);
        }

        return jsonResponse({
          message: "Complete todo is success",
          data: completedTodo,
        });
      },
    },
  },
});

console.log(`Server berjalan di ${server.url}`);