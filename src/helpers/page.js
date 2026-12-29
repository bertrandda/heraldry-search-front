export const getPageInfo = pathname =>
  window.__EMBLEM_DATA__?.path === pathname ? window.__EMBLEM_DATA__ : undefined
