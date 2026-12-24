import { checkDatabaseConnection } from "@block-editor/database";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        const database = await checkDatabaseConnection();
        return Response.json({ status: "ok", database: database ? "ok" : "error" });
    } catch {
        return Response.json({ status: "error", database: "error" }, { status: 503 });
    }
}
