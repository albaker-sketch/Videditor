// شبكة الطلاب (نفس المواضع بالافتتاح والختام)
export const GRID = [];
for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) GRID.push({ x: 1360 - c * 160, y: 600 + r * 140, r, c });
