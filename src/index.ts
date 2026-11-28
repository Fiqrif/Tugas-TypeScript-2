import { db } from "./db/db";
import { todosTable } from "./db/schema";
import { eq } from "drizzle-orm";

const server = Bun.serve({
  port: 8000,
  routes: {
    "/": Response.json({
      message: "you are accessing our todos API",
    }),

    "/api/todos": {
      GET: async () => {
        const todos = await db.select().from(todosTable);
        return Response.json(
          {
            message: "Get todos is success",
            data: todos,
          },
          { status: 200 },
        );
      },
      POST: async (req) => {
        const body = (await req.json()) as {
          title: string;
          content: string;
        };

        if (!body.title || !body.content) {
          return Response.json(
            {
              message: "Title and content is empty",
            },
            { status: 400 },
          );
        }

        const [newTodo] = await db
          .insert(todosTable)
          .values({
            title: body.title,
            content: body.content,
          })
          .returning();

        // insert into db
        return Response.json(
          {
            message: "Create todo is success",
            data: newTodo,
          },
          { status: 201 },
        );
      },
    },

    "/api/todos/:id": {
      GET: async (req) => {
        // get todo by id from db
        const params = req.params;
        const id = Number(params.id);

        if (Number.isNaN(id)) {
          return Response.json(
            {
              message: "Invalid id",
            },
            { status: 400 },
          );
        }

        const [todo] = await db
          .select()
          .from(todosTable)
          .where(eq(todosTable.id, Number(params.id)));

        if (!todo) {
          return Response.json(
            {
              message: "Todo id not found",
            },
            { status: 404 },
          );
        }

        return Response.json(
          {
            message: "Get todo by id is success",
            data: todo,
          },
          { status: 200 },
        );
      },
      PATCH: async (req) => {
        const params = req.params;
        const id = Number(params.id);
        const body = (await req.json()) as {
          title?: string;
          content?: string;
        };

        if (Number.isNaN(id)) {
          return Response.json(
            {
              message: "Invalid id",
            },
            { status: 400 },
          );
        }
        if (body.title !== undefined && !body.title.trim()) {
          return Response.json(
            {
              message: "Title cannot be empty",
            },
            { status: 400 },
          );
        }

        const [updatedTodo] = await db
          .update(todosTable)
          .set({
            title: body.title,
            content: body.content,
          })
          .where(eq(todosTable.id, id))
          .returning();

        if (!updatedTodo) {
          return Response.json(
            {
              message: "Todo id not found",
            },
            { status: 404 },
          );
        }

        return Response.json(
          {
            message: "Update todo is success",
            data: updatedTodo,
          },
          { status: 200 },
        );
      },
      DELETE: async (req) => {
        const params = req.params;
        const id = Number(params.id);

        if (Number.isNaN(id)) {
          return Response.json(
            {
              message: "Invalid id",
            },
            { status: 400 },
          );
        }

        const [deletedTodo] = await db
          .delete(todosTable)
          .where(eq(todosTable.id, id))
          .returning();

        if (!deletedTodo) {
          return Response.json(
            {
              message: "Todo id not found",
            },
            { status: 404 },
          );
        }

        return Response.json(
          {
            message: "Delete todo is success",
            data: deletedTodo,
          },
          { status: 200 },
        );
      },
    },
    "/api/todos/:id/complete": {
      POST: async (req) => {
        const params = req.params;
        const id = Number(params.id);

        if (Number.isNaN(id)) {
          return Response.json(
            {
              message: "Invalid id",
            },
            { status: 400 },
          );
        }

        const [completedTodo] = await db
          .update(todosTable)
          .set({
            completed: true,
          })
          .where(eq(todosTable.id, id))
          .returning();

        if (!completedTodo) {
          return Response.json(
            {
              message: "Todo id not found",
            },
            { status: 404 },
          );
        }

        return Response.json(
          {
            message: "Complete todo is success",
            data: completedTodo,
          },
          { status: 200 },
        );
      },
    },
  },
});

console.log(`Server berjalan di ${server.url}`);
