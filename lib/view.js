// Hàm hiển thị dùng chung cho trang (server) và thành phần tương tác (client)
export const COLORS = ['#ffd166', '#ff6b6b', '#5cc8ff', '#c792ff', '#7ee0a3', '#ff9f5a', '#ff8fc7', '#a8c0ff', '#e6e08a'];
export const groupsOf = (titles) => [...new Set(titles.map((t) => t.group))].sort((a, b) => (b === 'MCU') - (a === 'MCU'));
export const colorOf = (groups) => (g) => g === 'MCU' ? '#bfe4ff' : COLORS[(groups.indexOf(g) - 1) % COLORS.length];
export const PHASE = (t) => t.group === 'MCU' && t.phase ? t.phase : null;
export const year = (t, s) => t.release?.slice(0, 4) ?? s.noDate;
export const sortTitles = (list, sort) => [...list].sort((a, b) => sort === 'story'
  ? (a.order ?? 1e9) - (b.order ?? 1e9) || (a.release ?? '9').localeCompare(b.release ?? '9')
  : (a.release ?? '9').localeCompare(b.release ?? '9'));
export const href = (lang, kind, id) => `/${lang}/${kind}/${id ? `${id}/` : ''}`;

// Trạng thái giao diện sống qua các lần chuyển trang phía client
export const ui = { lane: 'MCU', scroll: null, uni: null };
export const store = {
  get(k, d) { try { return localStorage.getItem(k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* chế độ riêng tư */ } },
};
