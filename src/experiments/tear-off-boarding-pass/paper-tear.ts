export type PaperPose = { x: number; y: number; angle: number; tear: number; opacity: number };
export type TicketBounds = { x: number; y: number; width: number; height: number; seam: number };
export const intact: PaperPose = { x: 0, y: 0, angle: 0, tear: 0, opacity: 1 };

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const mix = (from: number, to: number, amount: number) => from + (to - from) * amount;

export function tugPose(progress: number, vertical: number, bounds: TicketBounds): PaperPose {
  return {
    x: bounds.width * (.012 * progress + .023 * progress * progress),
    y: bounds.height * .037 * progress + vertical * .29,
    angle: Math.PI / 180 * (38 * progress + Math.atan2(vertical, bounds.width) * 24),
    tear: progress,
    opacity: 1,
  };
}

function edgeInset(y: number, tear: number) {
  const cycle = y * 9.45 + .225;
  const round = Math.max(0, (Math.cos(cycle * Math.PI * 2) + .22) / 1.22);
  const irregular = .82 + .32 * Math.sin(Math.floor(cycle + .5) * 2.37 + .9);
  const exposed = clamp((tear * 1.07 - y) * 18);
  return (1.2 + Math.pow(round, 1.08) * 12.4 * irregular) * exposed;
}

export function tornEdge(tear: number) {
  if (tear <= .008) return "";
  const points = ["100% 0%", "100% 100%"];
  for (let index = 81; index >= 0; index--) {
    const y = index / 81;
    points.push(`${edgeInset(y, tear).toFixed(2)}% ${(y * 100).toFixed(2)}%`);
  }
  return `polygon(${points.join(",")})`;
}

export function paintTear(context: CanvasRenderingContext2D, pose: PaperPose, box: TicketBounds) {
  if (pose.tear <= .008 || pose.tear >= 1) return;

  const seam = box.x + box.seam;
  const bottom = box.y + box.height;
  const sine = Math.sin(pose.angle);
  const cosine = Math.cos(pose.angle);
  const edge = Math.min(.996, pose.tear * 1.02);
  const stubWidth = box.width - box.seam;

  function movingEdge(row: number) {
    const y = (row - 1) * box.height;
    const x = edgeInset(row, pose.tear) / 100 * stubWidth + 1;
    return { x: seam + pose.x + cosine * x - sine * y, y: bottom + pose.y + sine * x + cosine * y };
  }

  const upper = movingEdge(edge);
  const lower = movingEdge(1);
  const startY = box.y + edge * box.height;

  // The still-connected part of the perforation stretches into a short paper web.
  context.fillStyle = "#fcfbf8";
  context.beginPath();
  context.moveTo(seam - 1.5, startY);
  context.bezierCurveTo(mix(seam, upper.x, .25), startY + box.height * .049,
    mix(seam, upper.x, .76), upper.y + box.height * .046, upper.x, upper.y);
  context.lineTo(lower.x, lower.y);
  context.quadraticCurveTo((lower.x + seam) / 2, bottom + pose.y * .69, seam - 1.5, bottom - 2);
  context.closePath();
  context.fill();

  // A few narrow paper fibers remain ahead of the wider tear.
  for (let index = 1; index <= 2; index++) {
    const row = edge - index * .072;
    if (row <= 0) continue;
    const moving = movingEdge(row);
    const y = box.y + row * box.height;
    const reach = index === 1 ? .74 : .31;
    context.beginPath();
    context.moveTo(seam - 1, y - box.height * .023);
    context.quadraticCurveTo(mix(seam, moving.x, reach), mix(y, moving.y, reach) + box.height * .009,
      mix(seam, moving.x, reach * .6), y + box.height * .025);
    context.lineTo(seam - 1, y + box.height * .017);
    context.fill();
  }
}
