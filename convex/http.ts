import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";

const http = httpRouter();

http.route({
  path: "/clerk-webhook",
  method: "POST",
  handler: httpAction(async (ctx, request) => {
    const body = await request.json();
    const eventType = body.type as string;

    switch (eventType) {
      case "user.created":
      case "user.updated": {
        const { id, email_addresses, first_name, last_name, image_url } =
          body.data;
        const primaryEmail = email_addresses?.find(
          (e: { id: string }) => e.id === body.data.primary_email_address_id
        );
        await ctx.runMutation(internal.users.upsertUser, {
          clerkUserId: id,
          email: primaryEmail?.email_address ?? "",
          name: [first_name, last_name].filter(Boolean).join(" ") || "User",
          imageUrl: image_url ?? undefined,
        });
        break;
      }
      case "user.deleted": {
        if (body.data.id) {
          await ctx.runMutation(internal.users.deleteUser, {
            clerkUserId: body.data.id,
          });
        }
        break;
      }
      case "organization.created":
      case "organization.updated": {
        const { id, name, slug, image_url } = body.data;
        await ctx.runMutation(internal.organizations.upsertOrganization, {
          clerkOrgId: id,
          name: name ?? "",
          slug: slug ?? "",
          imageUrl: image_url ?? undefined,
        });
        break;
      }
      case "organization.deleted": {
        if (body.data.id) {
          await ctx.runMutation(internal.organizations.deleteOrganization, {
            clerkOrgId: body.data.id,
          });
        }
        break;
      }
    }

    return new Response("OK", { status: 200 });
  }),
});

export default http;
