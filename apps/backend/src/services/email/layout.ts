// The shared look of every mail: logo, white card, footer and building blocks.
// Mail apps only understand tables and inline styles, so no CSS classes here.
import { formatted, html, type SafeHtml } from "./html";

type Content = SafeHtml | null | undefined | false | "";
export type Tone = "info" | "success" | "warning" | "danger";

const COLOR = {
  brand: "#214c7b",
  text: "#1e293b",
  muted: "#64748b",
  line: "#e2e8f0",
  page: "#eef3f9",
  soft: "#f8fafc",
};

const TONES: Record<Tone, { bg: string; text: string; line: string }> = {
  info: { bg: "#eaf2fb", text: "#1b5fae", line: "#c9def5" },
  success: { bg: "#e8f7ef", text: "#0f7a4d", line: "#bfe8d2" },
  warning: { bg: "#fff6e5", text: "#92600a", line: "#f7dfae" },
  danger: { bg: "#fdecec", text: "#b42323", line: "#f6c9c9" },
};

const FONT = "font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;";
const SITE = "https://hellofi.in";
const SUPPORT_EMAIL = "contact@hellofi.in";
const LOGO =
  process.env.EMAIL_LOGO_URL || "https://be1.hellofi.in/images/logo.png";

const SOCIAL = [
  ["Facebook", "https://www.facebook.com/p/HelloFi-Recommerce-100087955281339"],
  ["Instagram", "https://www.instagram.com/buyandsellwithhellofi"],
  ["X", "https://x.com/hellofi_recom"],
  ["YouTube", "https://www.youtube.com/@HelloFiRecommerce"],
];

/** website of this server (test or live), for links to the customer's orders */
export const siteUrl = (path: string) =>
  `${(process.env.FRONTEND_URL || SITE).replace(/\/+$/, "")}${path}`;

/** full address of a file saved as an S3 key */
export const fileUrl = (key?: string | null) =>
  !key
    ? null
    : /^https?:\/\//i.test(key)
      ? key
      : `${(process.env.CDN_URL ?? "").replace(/\/+$/, "")}/${key.replace(/^\/+/, "")}`;

export const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export const formatDate = (d: Date) =>
  d.toLocaleString("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

export const paragraph = (text: string | SafeHtml) =>
  html`<p
    style="margin:0 0 16px;font-size:15px;line-height:1.65;color:${COLOR.text};"
  >
    ${text}
  </p>`;

/** a message staff wrote in the admin panel (bold, lists, …) */
export const message = (raw: string) =>
  html`<div style="margin:0 0 16px;font-size:15px;line-height:1.65;color:${COLOR.text};">
    ${formatted(raw)}
  </div>`;

export const button = (label: string, href: string) =>
  html`<table
    role="presentation"
    cellpadding="0"
    cellspacing="0"
    style="margin:8px 0 24px;"
  >
    <tr>
      <td bgcolor="${COLOR.brand}" style="border-radius:8px;">
        <a
          href="${href}"
          style="display:inline-block;padding:13px 26px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none;"
          >${label}</a
        >
      </td>
    </tr>
  </table>`;

/** coloured box for the one thing the reader must notice */
export const notice = (tone: Tone, title: string, text?: string | SafeHtml) => {
  const t = TONES[tone];
  return html`<table
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
    style="margin:0 0 24px;"
  >
    <tr>
      <td
        bgcolor="${t.bg}"
        style="border:1px solid ${t.line};border-radius:10px;padding:14px 18px;font-size:14px;line-height:1.6;color:${t.text};"
      >
        <b style="font-size:15px;">${title}</b>${text && html`<br />${text}`}
      </td>
    </tr>
  </table>`;
};

export type Row = [label: string, value: string | SafeHtml | null | undefined];

/** titled block with "label – value" lines; empty values are left out */
export const details = (title: string, rows: Row[], total?: Row) => {
  const shown = rows.filter(([, value]) => value);
  if (shown.length === 0 && !total) return null;
  return html`<table
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
    style="margin:0 0 24px;border:1px solid ${COLOR.line};border-radius:10px;border-collapse:separate;"
  >
    <tr>
      <td
        colspan="2"
        bgcolor="${COLOR.soft}"
        style="padding:12px 18px;border-bottom:1px solid ${COLOR.line};border-radius:10px 10px 0 0;font-size:14px;font-weight:700;color:${COLOR.brand};"
      >
        ${title}
      </td>
    </tr>
    ${shown.map(
      ([label, value]) =>
        html`<tr>
          <td
            width="42%"
            valign="top"
            style="padding:9px 8px 9px 18px;font-size:14px;line-height:1.5;color:${COLOR.muted};"
          >
            ${label}
          </td>
          <td
            valign="top"
            align="right"
            style="padding:9px 18px 9px 8px;font-size:14px;line-height:1.5;color:${COLOR.text};word-break:break-word;"
          >
            ${value}
          </td>
        </tr>`,
    )}${
      total &&
      html`<tr>
        <td
          style="padding:13px 8px 13px 18px;border-top:1px solid ${COLOR.line};font-size:15px;font-weight:700;color:${COLOR.text};"
        >
          ${total[0]}
        </td>
        <td
          align="right"
          style="padding:13px 18px 13px 8px;border-top:1px solid ${COLOR.line};font-size:17px;font-weight:700;color:${COLOR.brand};"
        >
          ${total[1]}
        </td>
      </tr>`
    }
  </table>`;
};

export interface ProductLine {
  name: string;
  image?: string | null;
  info: (string | null | undefined)[];
  price?: number;
}

export const products = (lines: ProductLine[]) =>
  html`<table
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
    style="margin:0 0 24px;border:1px solid ${COLOR.line};border-radius:10px;border-collapse:separate;"
  >
    ${lines.map((p, i) => {
      const line = i > 0 && `border-top:1px solid ${COLOR.line};`;
      return html`<tr>
        ${
          p.image &&
          html`<td
            width="72"
            valign="top"
            style="padding:16px 0 16px 18px;${line}"
          >
            <img
              src="${p.image}"
              width="64"
              height="64"
              alt=""
              style="display:block;border:0;border-radius:8px;object-fit:contain;"
            />
          </td>`
        }
        <td
          valign="top"
          ${!p.image && html`colspan="2"`}
          style="padding:16px 8px 16px 18px;${line}"
        >
          <div
            style="font-size:15px;font-weight:600;line-height:1.4;color:${COLOR.text};"
          >
            ${p.name}
          </div>
          <div
            style="padding-top:4px;font-size:13px;line-height:1.6;color:${COLOR.muted};"
          >
            ${p.info.filter(Boolean).join(" · ")}
          </div>
        </td>
        <td
          valign="top"
          align="right"
          style="padding:16px 18px 16px 0;font-size:15px;font-weight:700;white-space:nowrap;color:${COLOR.text};${line}"
        >
          ${p.price !== undefined && inr(p.price)}
        </td>
      </tr>`;
    })}
  </table>`;

/** progress line: done steps are filled, the rest is grey */
export const steps = (list: { label: string; done: boolean }[]) =>
  list.length > 1 &&
  html`<table
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
    style="margin:0 0 24px;table-layout:fixed;"
  >
    <tr>
      ${list.map(
        (s) =>
          html`<td valign="top" style="padding:0 3px;">
            <div
              style="height:6px;line-height:6px;font-size:0;border-radius:3px;background:${s.done ? COLOR.brand : COLOR.line};"
            >
              &nbsp;
            </div>
            <div
              style="padding-top:8px;font-size:12px;line-height:1.35;color:${s.done ? COLOR.brand : COLOR.muted};font-weight:${s.done ? "700" : "400"};"
            >
              ${s.label}
            </div>
          </td>`,
      )}
    </tr>
  </table>`;

export const code = (value: string) =>
  html`<table
    role="presentation"
    width="100%"
    cellpadding="0"
    cellspacing="0"
    style="margin:0 0 24px;"
  >
    <tr>
      <td
        align="center"
        bgcolor="${TONES.info.bg}"
        style="border:1px solid ${TONES.info.line};border-radius:10px;padding:22px 10px;font-size:34px;font-weight:700;letter-spacing:8px;color:${COLOR.brand};"
      >
        ${value}
      </td>
    </tr>
  </table>`;

export interface Mail {
  subject: string;
  html: string;
}

/** puts the content into the HelloFi frame */
export function layout(input: {
  subject: string;
  title: string;
  /** short line shown next to the subject in the inbox */
  preview: string;
  tone?: Tone;
  badge?: string;
  body: Content[];
  /** staff mails have no social links */
  internal?: boolean;
}): Mail {
  const tone = TONES[input.tone ?? "info"];
  const page = html`<!DOCTYPE html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width,initial-scale=1" />
        <meta name="color-scheme" content="light" />
        <title>${input.subject}</title>
      </head>
      <body style="margin:0;padding:0;background:${COLOR.page};">
        <div data-preheader style="display:none;max-height:0;overflow:hidden;">
          ${input.preview}
        </div>
        <table
          role="presentation"
          width="100%"
          cellpadding="0"
          cellspacing="0"
          bgcolor="${COLOR.page}"
          style="${FONT}"
        >
          <tr>
            <td align="center" style="padding:28px 12px;">
              <table
                role="presentation"
                width="100%"
                cellpadding="0"
                cellspacing="0"
                style="max-width:600px;"
              >
                <tr>
                  <td align="center" style="padding:0 0 20px;">
                    <a
                      href="${SITE}"
                      style="text-decoration:none;font-size:22px;font-weight:700;color:${COLOR.brand};"
                      ><img
                        src="${LOGO}"
                        width="110"
                        alt="HelloFi"
                        style="display:block;border:0;"
                    /></a>
                  </td>
                </tr>
                <tr>
                  <td
                    bgcolor="#ffffff"
                    style="border:1px solid ${COLOR.line};border-top:4px solid ${COLOR.brand};border-radius:14px;padding:32px 28px 8px;"
                  >
                    ${input.badge && html`<span style="display:inline-block;margin:0 0 14px;padding:5px 12px;border-radius:20px;background:${tone.bg};font-size:12px;font-weight:700;color:${tone.text};">${input.badge}</span>`}
                    <h1
                      style="margin:0 0 18px;font-size:23px;line-height:1.35;font-weight:700;color:${COLOR.text};"
                    >
                      ${input.title}
                    </h1>
                    ${input.body}
                  </td>
                </tr>
                <tr>
                  <td
                    align="center"
                    style="padding:24px 16px 0;font-size:12px;line-height:1.7;color:${COLOR.muted};"
                  >
                    ${
                      !input.internal &&
                      html`<p style="margin:0 0 10px;font-size:13px;">
                          Need help?
                          <a
                            href="mailto:${SUPPORT_EMAIL}"
                            style="color:${COLOR.brand};"
                            >${SUPPORT_EMAIL}</a
                          >
                          or call
                          <a
                            href="tel:+918150835583"
                            style="color:${COLOR.brand};white-space:nowrap;"
                            >81508 35583</a
                          >
                        </p>
                        <p style="margin:0 0 14px;">
                          ${SOCIAL.map(([name, url], i) => html`${i > 0 && html` &nbsp;·&nbsp; `}<a href="${url}" style="color:${COLOR.brand};text-decoration:none;">${name}</a>`)}
                        </p>`
                    }
                    <p style="margin:0 0 10px;">
                      <b>HelloFi Recommerce</b><br />No 28, 1st Floor, 1st Main
                      Road, Near To Wipro Park, 1st Block Koramangala,
                      Bengaluru, Karnataka 560034
                    </p>
                    <p style="margin:0 0 10px;">
                      ${input.internal ? "Automatic message for the HelloFi team." : "You received this mail because of your activity on HelloFi."}
                    </p>
                    <p style="margin:0;">
                      <a
                        href="${SITE}/privacy-policy"
                        style="color:${COLOR.muted};"
                        >Privacy Policy</a
                      >
                      &nbsp;|&nbsp;
                      <a
                        href="${SITE}/terms-conditions"
                        style="color:${COLOR.muted};"
                        >Terms &amp; Conditions</a
                      ><br />© ${new Date().getFullYear()} HelloFi Recommerce.
                      All rights reserved.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </body>
    </html>`;
  return { subject: input.subject, html: page.toString() };
}
