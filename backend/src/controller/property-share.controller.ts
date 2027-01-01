import type { Request, Response } from "express";
import { asyncHandler } from "../utils/asyncHandler";
import { getPropertyById } from "../services/property.service";

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const truncate = (value: string, maxLength: number): string =>
  value.length > maxLength
    ? `${value.slice(0, maxLength - 3)}...`
    : value;

export const shareProperty = asyncHandler(
  async (req: Request, res: Response) => {
    const propertyId = Number(req.params.id);

    const property = await getPropertyById(propertyId);

    const frontendUrl = (
      process.env.FRONTEND_URL || "https://www.stay-in.co.za"
    ).replace(/\/$/, "");

    const propertyUrl = `${frontendUrl}/properties/${property.id}`;

    const forwardedProtocol = req.get("x-forwarded-proto");
    const protocol = forwardedProtocol?.split(",")[0] || req.protocol;

    const shareUrl = `${protocol}://${req.get("host")}${req.originalUrl}`;

    const mainImage = property.images[0]?.url;

    const title = escapeHtml(`${property.title} | StayIN`);

    const description = escapeHtml(
      truncate(
        `${property.description} Located in ${property.suburb}, ${property.town}, ${property.province}. Monthly rent: R${Number(property.monthlyRent).toLocaleString("en-ZA")}.`,
        300,
      ),
    );

    const imageMeta = mainImage
      ? `<meta property="og:image" content="${escapeHtml(mainImage)}" />
         <meta property="og:image:secure_url" content="${escapeHtml(mainImage)}" />
         <meta property="og:image:alt" content="${escapeHtml(property.title)}" />`
      : "";

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />

  <title>${title}</title>

  <meta name="description" content="${description}" />

  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="StayIN" />
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:url" content="${escapeHtml(shareUrl)}" />

  ${imageMeta}

  <meta name="twitter:card" content="${mainImage ? "summary_large_image" : "summary"}" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  ${mainImage ? `<meta name="twitter:image" content="${escapeHtml(mainImage)}" />` : ""}

  <link rel="canonical" href="${escapeHtml(propertyUrl)}" />

  <meta http-equiv="refresh" content="0;url=${escapeHtml(propertyUrl)}" />

  <script>
    window.location.replace(${JSON.stringify(propertyUrl)});
  </script>
</head>

<body>
  <p>Redirecting to StayIN...</p>
  <p>
    If you are not redirected,
    <a href="${escapeHtml(propertyUrl)}">view this property on StayIN</a>.
  </p>
</body>
</html>`;

    res.status(200);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.setHeader("Cache-Control", "public, max-age=300");

    return res.send(html);
  },
);