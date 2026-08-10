import { describe, expect, it } from "vitest";
import type { NextRequest } from "next/server";
import { POST } from "./route";
import { makeJpeg, makePng, makeSvg, makeUnsafeSvg } from "@/lib/image/test-fixtures";

const validSettings = JSON.stringify({ scale: 100, padding: 10, background: "#ffffff", transparent: false });

function buildRequest(form: FormData): NextRequest {
  const request = new Request("http://localhost/api/v1/generate", { method: "POST", body: form });
  return request as unknown as NextRequest;
}

async function validForm(): Promise<FormData> {
  const png = await makePng(20, 20);
  const form = new FormData();
  form.append("image", new File([new Uint8Array(png)], "logo.png", { type: "image/png" }));
  form.append("settings", validSettings);
  form.append("profile", "nextjs");
  return form;
}

async function readErrorBody(response: Response) {
  expect(response.headers.get("content-type")).toContain("application/json");
  return response.json();
}

describe("POST /api/v1/generate", () => {
  it("returns a ZIP with the correct headers for a valid PNG request", async () => {
    const png = await makePng(20, 20);
    const form = new FormData();
    form.append("image", new File([new Uint8Array(png)], "logo.png", { type: "image/png" }));
    form.append("settings", validSettings);
    form.append("profile", "nextjs");

    const response = await POST(buildRequest(form));

    expect(response.status).toBe(200);
    expect(response.headers.get("Content-Type")).toBe("application/zip");
    expect(response.headers.get("Content-Disposition")).toBe('attachment; filename="favforge-nextjs.zip"');

    const bytes = Buffer.from(await response.arrayBuffer());
    expect(bytes.subarray(0, 4).toString("hex")).toBe("504b0304");
  });

  it("accepts a safe SVG source", async () => {
    const svg = makeSvg(64, 64);
    const form = new FormData();
    form.append("image", new File([new Uint8Array(svg)], "logo.svg", { type: "image/svg+xml" }));
    form.append("settings", validSettings);
    form.append("profile", "nextjs");

    const response = await POST(buildRequest(form));
    expect(response.status).toBe(200);
  });

  it("rejects a non-multipart request with 400", async () => {
    const request = new Request("http://localhost/api/v1/generate", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: "{}",
    }) as unknown as NextRequest;

    const response = await POST(request);
    expect(response.status).toBe(400);
    const body = await readErrorBody(response);
    expect(body.error.code).toBe("INVALID_CONTENT_TYPE");
  });

  it("rejects a missing settings field with 400", async () => {
    const form = new FormData();
    form.append("image", new File([], "logo.png", { type: "image/png" }));
    form.append("profile", "nextjs");
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(400);
    expect((await readErrorBody(response)).error.code).toBe("MISSING_FIELD");
  });

  it("rejects malformed settings JSON with 400", async () => {
    const form = await validForm();
    form.set("settings", "{not json");
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(400);
    expect((await readErrorBody(response)).error.code).toBe("MALFORMED_SETTINGS_JSON");
  });

  it("rejects invalid settings values with 400", async () => {
    const form = await validForm();
    form.set("settings", JSON.stringify({ scale: 999, padding: 10, background: "#ffffff", transparent: false }));
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(400);
    expect((await readErrorBody(response)).error.code).toBe("INVALID_SETTINGS");
  });

  it("rejects an unsupported profile with 400", async () => {
    const form = await validForm();
    form.set("profile", "figma");
    const response = await POST(buildRequest(form));
    expect(response.status).toBe(400);
    expect((await readErrorBody(response)).error.code).toBe("UNSUPPORTED_PROFILE");
  });

  it("rejects an oversized image with 413", async () => {
    const big = new Uint8Array(4 * 1024 * 1024 + 1);
    const form = new FormData();
    form.append("image", new File([big], "logo.png", { type: "image/png" }));
    form.append("settings", validSettings);
    form.append("profile", "nextjs");

    const response = await POST(buildRequest(form));
    expect(response.status).toBe(413);
    expect((await readErrorBody(response)).error.code).toBe("FILE_TOO_LARGE");
  });

  it("rejects a MIME/signature mismatch with 415", async () => {
    const jpeg = await makeJpeg(20, 20);
    const form = new FormData();
    form.append("image", new File([new Uint8Array(jpeg)], "logo.png", { type: "image/png" }));
    form.append("settings", validSettings);
    form.append("profile", "nextjs");

    const response = await POST(buildRequest(form));
    expect(response.status).toBe(415);
    expect((await readErrorBody(response)).error.code).toBe("UNSUPPORTED_IMAGE_TYPE");
  });

  it("rejects hostile SVG content with 422", async () => {
    const svg = makeUnsafeSvg();
    const form = new FormData();
    form.append("image", new File([new Uint8Array(svg)], "logo.svg", { type: "image/svg+xml" }));
    form.append("settings", validSettings);
    form.append("profile", "nextjs");

    const response = await POST(buildRequest(form));
    expect(response.status).toBe(422);
    expect((await readErrorBody(response)).error.code).toBe("UNPROCESSABLE_IMAGE");
  });

  it("produces byte-identical ZIP archives for identical requests", async () => {
    const png = await makePng(20, 20);
    const buildForm = () => {
      const form = new FormData();
      form.append("image", new File([new Uint8Array(png)], "logo.png", { type: "image/png" }));
      form.append("settings", validSettings);
      form.append("profile", "nextjs");
      return form;
    };

    const first = await POST(buildRequest(buildForm()));
    const second = await POST(buildRequest(buildForm()));

    const firstBytes = Buffer.from(await first.arrayBuffer());
    const secondBytes = Buffer.from(await second.arrayBuffer());
    expect(firstBytes.equals(secondBytes)).toBe(true);
  });
});
