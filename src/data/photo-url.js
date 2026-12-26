export const pageUrl = (p) => `https://www.pexels.com/photo/${p.page}/`;
export const fileUrl = (p, width = 1600) =>
  `https://images.pexels.com/photos/${p.id}/pexels-photo-${p.id}.${p.ext}?auto=compress&cs=tinysrgb&fm=jpg&w=${width}`;
