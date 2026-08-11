import { NextResponse, type NextRequest } from "next/server";

const internalPaths: Record<string, string> = {
  "/": "/en",
  "/generator": "/en/generator",
  "/checker": "/en/checker",
  "/your-favicon-is-ready": "/en/your-favicon-is-ready",
};

export function proxy(request: NextRequest) {
  const destination = internalPaths[request.nextUrl.pathname];

  if (!destination) {
    return NextResponse.next();
  }

  const url = request.nextUrl.clone();
  url.pathname = destination;
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set("x-favforge-internal-locale", "en");

  return NextResponse.rewrite(url, { request: { headers: requestHeaders } });
}

export const config = {
  matcher: ["/", "/generator", "/checker", "/your-favicon-is-ready"],
};
