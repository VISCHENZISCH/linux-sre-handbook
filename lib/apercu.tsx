import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { svgLogo } from "@/components/Logo";
import type { Logo } from "./logos";

// L'image qui s'affiche quand on partage un lien
export const taille = { width: 1200, height: 630 };
// Un dossier fixe par fonction : sinon, le build embarque tout le projet dans chaque page
const police = (nom: string) => readFileSync(join(process.cwd(), "lib", "polices", nom));
const logoSvg = (nom: string) => readFileSync(join(process.cwd(), "public", "logos", `${nom}.svg`));
const image = (svg: string | Buffer) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

export function apercu(titre: string, texte: string, logo?: Logo) {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", background: "#ffffff", color: "#151515", borderBottom: "16px solid #08693a", fontFamily: "texte" }}>
      <img src={image(svgLogo)} width={324} height={84} alt="" />
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", gap: 56 }}>
        <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
          <div style={{ fontFamily: "titre", fontSize: titre.length > 24 ? 76 : 96, lineHeight: 1.05, letterSpacing: "-0.03em" }}>{titre}</div>
          <div style={{ marginTop: 26, fontSize: 36, lineHeight: 1.35, color: "#4a4a4d" }}>{texte}</div>
        </div>
        {logo && <img src={image(logoSvg(logo))} width={210} height={210} alt="" style={{ objectFit: "contain" }} />}
      </div>
    </div>,
    { ...taille, fonts: [{ name: "titre", data: police("titre.ttf"), weight: 800 }, { name: "texte", data: police("texte.ttf"), weight: 500 }] },
  );
}
