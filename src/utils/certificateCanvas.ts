import type { Certificate } from "../types";

export function downloadCertificatePng(cert: Certificate): void {
  const width = 1400;
  const height = 920;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  // Background
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, width, height);

  // Outer refined border
  ctx.strokeStyle = "#0F766E";
  ctx.lineWidth = 10;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Inner subtle hairline border
  ctx.strokeStyle = "#F59E0B";
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 56, width - 112, height - 112);

  // Top header band accent
  ctx.fillStyle = "#0F766E";
  ctx.fillRect(56, 56, width - 112, 16);

  // Brand title
  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 40px 'Bricolage Grotesque', system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText("GigNest", width / 2, 165);

  ctx.fillStyle = "#0F766E";
  ctx.font = "600 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("HYPERLOCAL VERIFIED SKILL CERTIFICATE", width / 2, 205);

  // Divider
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(460, 240);
  ctx.lineTo(940, 240);
  ctx.stroke();

  // Presented to
  ctx.fillStyle = "#64748B";
  ctx.font = "500 22px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("This certifies that", width / 2, 310);

  // Freelancer Name
  ctx.fillStyle = "#0F172A";
  ctx.font = "bold 62px 'Bricolage Grotesque', system-ui, sans-serif";
  ctx.fillText(cert.freelancerName, width / 2, 390);

  // Subtitle
  ctx.fillStyle = "#475569";
  ctx.font = "400 24px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("has successfully passed the timed GigNest Skill Assessment in", width / 2, 460);

  // Skill Name
  ctx.fillStyle = "#D97706";
  ctx.font = "bold 46px 'Bricolage Grotesque', system-ui, sans-serif";
  ctx.fillText(cert.skill, width / 2, 535);

  // Score detail
  ctx.fillStyle = "#0F766E";
  ctx.font = "600 26px 'JetBrains Mono', monospace";
  ctx.fillText(`Verified Score: ${cert.score}%  (Passing Threshold: 70%)`, width / 2, 600);

  // Bottom metadata strip
  ctx.strokeStyle = "#E2E8F0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(140, 685);
  ctx.lineTo(1260, 685);
  ctx.stroke();

  ctx.textAlign = "left";
  ctx.fillStyle = "#64748B";
  ctx.font = "500 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("ISSUE DATE", 160, 740);
  ctx.fillStyle = "#0F172A";
  ctx.font = "600 24px 'JetBrains Mono', monospace";
  ctx.fillText(cert.issuedDate, 160, 778);

  ctx.textAlign = "center";
  ctx.fillStyle = "#64748B";
  ctx.font = "500 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("CERTIFICATE ID", width / 2, 740);
  ctx.fillStyle = "#0F172A";
  ctx.font = "600 24px 'JetBrains Mono', monospace";
  ctx.fillText(cert.id, width / 2, 778);

  ctx.textAlign = "right";
  ctx.fillStyle = "#64748B";
  ctx.font = "500 18px 'Plus Jakarta Sans', system-ui, sans-serif";
  ctx.fillText("VERIFIED BY", 1240, 740);
  ctx.fillStyle = "#0F766E";
  ctx.font = "bold 24px 'Bricolage Grotesque', system-ui, sans-serif";
  ctx.fillText("GigNest Local Trust", 1240, 778);

  const link = document.createElement("a");
  link.download = `GigNest-Certificate-${cert.id}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();
}
