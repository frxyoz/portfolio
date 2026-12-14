/* The social image renderer embeds image bytes; next/image is not supported. */
/* eslint-disable @next/next/no-img-element */
import { ImageResponse } from "next/og";
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 630 };
export const PORTFOLIO_IMAGE_SIZE = { width: 1600, height: 800 };
const font = (name: string) =>
  readFileSync(join(process.cwd(), "src/app/fonts", name));
const star = "M50 2 62 35 98 36 70 58 79 94 50 73 20 94 29 58 2 36 38 35Z";

export function socialImage(kind: "portfolio" | "minddo") {
  const portfolio = kind === "portfolio";
  const size = portfolio ? PORTFOLIO_IMAGE_SIZE : SOCIAL_IMAGE_SIZE;
  const portrait = `data:image/png;base64,${readFileSync(join(process.cwd(), "public/social-portrait.png")).toString("base64")}`;
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: "#faf3df",
        color: "#352c23",
        padding: 35,
        fontFamily: "Archivo",
      }}
    >
      <div
        style={{
          position: "relative",
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#efe3c3",
          border: "2px solid #b5a582",
          borderRadius: 38,
          padding: "75px 65px",
          gap: 65,
        }}
      >
        {[30, size.height - 112].map((top) => (
          <div
            key={top}
            style={{
              position: "absolute",
              left: 25,
              right: 25,
              top,
              display: "flex",
              justifyContent: "space-between",
            }}
          >
            {Array.from({ length: portfolio ? 25 : 18 }, (_, i) => (
              <svg key={i} width="26" height="26" viewBox="0 0 100 100">
                <path d={star} fill="#352c23" />
              </svg>
            ))}
          </div>
        ))}
        {portfolio && (
          <div
            style={{
              display: "flex",
              width: "33%",
              background: "#c5dcd7",
              alignItems: "flex-end",
              justifyContent: "center",
              border: "1px solid #8c8067",
              transform: "rotate(-2deg)",
            }}
          >
            <img
              src={portrait}
              width={340}
              height={555}
              alt=""
              style={{ objectFit: "contain" }}
            />
          </div>
        )}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            flex: 1,
          }}
        >
          <div
            style={{
              fontFamily: "Special Elite",
              fontSize: portfolio ? 25 : 21,
            }}
          >
            PERMANENT LICENSE TO CREATE
          </div>
          <div
            style={{
              display: "flex",
              fontSize: portfolio ? 100 : 80,
              fontWeight: 800,
              letterSpacing: "-0.035em",
              marginTop: 20,
            }}
          >
            {portfolio ? "OLRIC ZENG" : "MindDo.AI"}
          </div>
          <div
            style={{
              fontFamily: "Special Elite",
              fontSize: portfolio ? 25 : 24,
              color: "#99506a",
              marginTop: 35,
              lineHeight: 1.5,
            }}
          >
            {portfolio
              ? "Computer Science · Cornell University"
              : "Engineering field notes by Olric Zeng"}
          </div>
          <div
            style={{
              fontFamily: "Special Elite",
              fontSize: portfolio ? 23 : 21,
              marginTop: 35,
              lineHeight: 1.5,
            }}
          >
            {portfolio
              ? "Fullstack. Infrastructure. Machine learning."
              : "A student project goes in. A showcase comes out."}
          </div>
          <div
            style={{ fontFamily: "Special Elite", fontSize: 18, marginTop: 45 }}
          >
            OLRICZENG.COM · FOLLOW YOUR CURIOSITY
          </div>
        </div>
      </div>
    </div>,
    {
      ...size,
      fonts: [
        {
          name: "Archivo",
          data: font("Archivo-ExtraBold.ttf"),
          weight: 800,
          style: "normal",
        },
        {
          name: "Special Elite",
          data: font("SpecialElite-Regular.ttf"),
          weight: 400,
          style: "normal",
        },
      ],
    },
  );
}
