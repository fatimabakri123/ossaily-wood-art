
import { withSupabase } from "@supabase/server";

const MAX_BODY_SIZE = 16 * 1024;

function errorResponse(message: string, status: number) {
  return Response.json(
    { success: false, error: message },
    { status },
  );
}

export default {
  fetch: withSupabase(
    { auth: ["user", "publishable"] },
    async (req, ctx) => {
      if (req.method !== "POST") {
        return errorResponse("Method not allowed", 405);
      }

      const contentType = req.headers.get("content-type") ?? "";

      if (!contentType.includes("application/json")) {
        return errorResponse("Content-Type must be application/json", 415);
      }

      let rawBody: string;

      try {
        rawBody = await req.text();
      } catch {
        return errorResponse("Could not read request body", 400);
      }

      if (new TextEncoder().encode(rawBody).length > MAX_BODY_SIZE) {
        return errorResponse("Request body is too large", 413);
      }

      let body: {
        customer?: unknown;
        items?: unknown;
        payment_method?: unknown;
      };

      try {
        body = JSON.parse(rawBody);
      } catch {
        return errorResponse("Invalid JSON body", 400);
      }

      // Validate the root JSON value before accessing its properties.
      if (
        !body ||
        typeof body !== "object" ||
        Array.isArray(body)
      ) {
        return errorResponse("Invalid request body", 400);
      }

      if (
        !body.customer ||
        typeof body.customer !== "object" ||
        Array.isArray(body.customer)
      ) {
        return errorResponse("Invalid customer information", 400);
      }

      if (!Array.isArray(body.items) || body.items.length === 0) {
        return errorResponse("Your cart is empty", 400);
      }

      if (body.items.length > 50) {
        return errorResponse("Too many items in the order", 400);
      }

      if (
        body.payment_method !== "cash_on_delivery" &&
        body.payment_method !== "whish"
      ) {
        return errorResponse("Invalid payment method", 400);
      }

      try {
        const { data, error } = await ctx.supabaseAdmin.rpc(
          "create_store_order",
          {
            p_customer: body.customer,
            p_items: body.items,
            p_payment_method: body.payment_method,
            p_user_id: ctx.userClaims?.id ?? null,
          },
        );

        if (error) {
          console.error("Create order database error:", error.message);

          return errorResponse(
            "We could not create your order. Please check your details and try again.",
            400,
          );
        }

        return Response.json(data, { status: 201 });
      } catch (error) {
        console.error("Create order unexpected error:", error);

        return errorResponse("An unexpected error occurred", 500);
      }
    },
  ),
};
