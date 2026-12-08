// 테스트 전용 가짜 Supabase(PostgREST) 서버. 외부 패키지 없이 node:http만 사용한다.
// supabase-js가 보내는 요청 중 이 프로젝트가 쓰는 부분만 흉내 낸다:
//   POST   /rest/v1/:table          (insert, Prefer: return=representation 지원)
//   GET    /rest/v1/:table          (select, order, limit, eq./lt. 필터)
//   DELETE /rest/v1/:table          (eq. 필터)
// 테스트 보조:
//   POST /__reset[?table=이름]      테이블 비우기(지정 없으면 전부)
//   GET  /__rows/:table             저장된 원본 행(password_hash 포함) 조회
//   POST /__seed/:table             행 직접 삽입(created_at 지정 가능)
import { randomUUID } from "node:crypto";
import http from "node:http";

const PORT = Number(process.env.FAKE_SUPABASE_PORT || 54329);
const tables = { rsvp: [], guestbook: [] };
let clock = Date.parse("2026-12-01T00:00:00Z");
const nextTimestamp = () => new Date((clock += 1000)).toISOString();

const CHECKS = {
  rsvp: (r) =>
    ["groom", "bride"].includes(r.side) &&
    typeof r.name === "string" &&
    typeof r.attending === "boolean" &&
    (r.meal == null || ["yes", "no", "undecided"].includes(r.meal)) &&
    Number.isInteger(r.companions) &&
    r.companions >= 0 &&
    r.companions <= 10,
  guestbook: (r) =>
    typeof r.name === "string" &&
    typeof r.message === "string" &&
    [...r.message].length <= 200 &&
    typeof r.password_hash === "string",
};

function send(res, status, body, headers = {}) {
  res.writeHead(status, { "Content-Type": "application/json", ...headers });
  res.end(body === undefined ? "" : JSON.stringify(body));
}

function readBody(req) {
  return new Promise((resolve) => {
    let data = "";
    req.on("data", (c) => (data += c));
    req.on("end", () => resolve(data ? JSON.parse(data) : null));
  });
}

const RESERVED = new Set(["select", "order", "limit", "offset", "columns"]);

function applyQuery(rows, params) {
  let out = rows.slice();
  for (const [key, raw] of params) {
    if (RESERVED.has(key)) continue;
    const [op, ...rest] = raw.split(".");
    const val = rest.join(".");
    if (op === "eq") out = out.filter((r) => String(r[key]) === val);
    else if (op === "lt") out = out.filter((r) => r[key] < val);
    else throw new Error(`unsupported filter ${key}=${raw}`);
  }
  const order = params.get("order");
  if (order) {
    const [col, dir] = order.split(".");
    out.sort((a, b) => (a[col] < b[col] ? -1 : a[col] > b[col] ? 1 : 0) * (dir === "desc" ? -1 : 1));
  }
  const offset = Number(params.get("offset") || 0);
  const limit = params.get("limit");
  out = out.slice(offset, limit ? offset + Number(limit) : undefined);
  return out;
}

function project(rows, select) {
  if (!select || select === "*") return rows;
  const cols = select.split(",").map((c) => c.trim());
  return rows.map((r) => Object.fromEntries(cols.map((c) => [c, r[c]])));
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  const path = url.pathname;

  try {
    if (path === "/__reset" && req.method === "POST") {
      const only = url.searchParams.get("table");
      for (const k of Object.keys(tables)) if (!only || only === k) tables[k] = [];
      return send(res, 200, { ok: true });
    }
    const rowsMatch = /^\/__rows\/(\w+)$/.exec(path);
    if (rowsMatch) return send(res, 200, tables[rowsMatch[1]] ?? []);
    const seedMatch = /^\/__seed\/(\w+)$/.exec(path);
    if (seedMatch && req.method === "POST") {
      const items = [].concat(await readBody(req));
      for (const it of items) {
        tables[seedMatch[1]].push({ id: randomUUID(), created_at: nextTimestamp(), ...it });
      }
      return send(res, 201, { ok: true });
    }

    const m = /^\/rest\/v1\/(\w+)$/.exec(path);
    if (!m || !(m[1] in tables)) return send(res, 404, { message: "not found" });
    if (!req.headers.apikey) return send(res, 401, { message: "No API key found in request" });

    const table = m[1];
    const accept = String(req.headers.accept || "");
    const prefer = String(req.headers.prefer || "");
    const wantsObject = accept.includes("vnd.pgrst.object+json");

    if (req.method === "GET") {
      const rows = project(applyQuery(tables[table], url.searchParams), url.searchParams.get("select"));
      if (wantsObject) {
        if (rows.length !== 1) return send(res, 406, { code: "PGRST116", message: "not one row" });
        return send(res, 200, rows[0]);
      }
      return send(res, 200, rows);
    }

    if (req.method === "POST") {
      const inserted = [];
      for (const item of [].concat(await readBody(req))) {
        const row = {
          id: randomUUID(),
          created_at: nextTimestamp(),
          ...(table === "rsvp" ? { companions: 0, meal: null, phone_tail: null } : {}),
          ...item,
        };
        if (!CHECKS[table](row)) return send(res, 400, { code: "23514", message: "check violation" });
        inserted.push(row);
      }
      tables[table].push(...inserted);
      if (!prefer.includes("return=representation")) return send(res, 201);
      const rows = project(inserted, url.searchParams.get("select"));
      return send(res, 201, wantsObject ? rows[0] : rows);
    }

    if (req.method === "DELETE") {
      const targets = new Set(applyQuery(tables[table], url.searchParams).map((r) => r.id));
      tables[table] = tables[table].filter((r) => !targets.has(r.id));
      return send(res, 204);
    }

    return send(res, 405, { message: "method not allowed" });
  } catch (err) {
    return send(res, 500, { message: String(err) });
  }
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`fake supabase listening on http://127.0.0.1:${PORT}`);
});
