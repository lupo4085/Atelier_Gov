// 值班台用的 GitHub 接口：令牌与请求。网站不再使用 Firebase，也没有账号系统；
// 只有值班台在发布时用 GitHub 访问令牌写入仓库。令牌存在 sessionStorage，关闭标签页即清除。
const GITHUB_OWNER = 'lupo4085';
const GITHUB_REPO = 'Atelier_Gov';
const GITHUB_API_BASE = 'https://api.github.com';

function setGitHubToken(token) { sessionStorage.setItem('github_pat', token); }
function getGitHubToken() { return sessionStorage.getItem('github_pat'); }
function clearGitHubToken() { sessionStorage.removeItem('github_pat'); }

async function githubApiRequest(path, method = 'GET', body = null) {
  const token = getGitHubToken();
  if (!token) throw new Error('还没有输入 GitHub 访问令牌。');
  const headers = { Authorization: `token ${token}`, Accept: 'application/vnd.github.v3+json' };
  if (body) headers['Content-Type'] = 'application/json';
  const res = await fetch(`${GITHUB_API_BASE}/repos/${GITHUB_OWNER}/${GITHUB_REPO}${path}`, { method, headers, body: body ? JSON.stringify(body) : null });
  if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.message || `GitHub 请求失败：${res.status}`); }
  return res.status === 204 ? null : res.json();
}

window.setGitHubToken = setGitHubToken;
window.getGitHubToken = getGitHubToken;
window.clearGitHubToken = clearGitHubToken;
window.githubApiRequest = githubApiRequest;
