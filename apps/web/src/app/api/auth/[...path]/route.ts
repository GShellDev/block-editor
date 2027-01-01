import { auth } from "@/libs/auth/server";

export const { GET, POST } = auth.handler();
