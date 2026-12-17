/* Shared Open Graph and Twitter artwork. */
import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 630 };
export const PORTFOLIO_IMAGE_SIZE = SOCIAL_IMAGE_SIZE;
const font = (name: string) =>
  readFileSync(join(process.cwd(), "src/app/fonts", name));

export function socialImage(kind: "portfolio" | "minddo") {
  if (kind === "portfolio") {
    return new Response(
      readFileSync(join(process.cwd(), "public/social/linkedin-featured.png")),
      { headers: { "Content-Type": "image/png" } },
    );
  }

  return new ImageResponse(
    <div style={{
      width: "100%", height: "100%", display: "flex",
      flexDirection: "column", justifyContent: "center",
      padding: "90px 100px", background: "#faf3df", color: "#352c23",
      fontFamily: "Archivo",
    }}>
      <div style={{ fontSize: 100, fontWeight: 800, letterSpacing: "-0.035em" }}>
        MindDo.AI
      </div>
      <div style={{ fontSize: 30, marginTop: 32 }}>
        Architecture, queues, workers and autoscaling
      </div>
      <div style={{ fontFamily: "Special Elite", fontSize: 26, marginTop: 56, color: "#99506a" }}>
        Olric Zeng
      </div>
    </div>,
    {
      ...SOCIAL_IMAGE_SIZE,
      fonts: [
        { name: "Archivo", data: font("Archivo-ExtraBold.ttf"), weight: 800, style: "normal" },
        { name: "Special Elite", data: font("SpecialElite-Regular.ttf"), weight: 400, style: "normal" },
      ],
    },
  );
}
