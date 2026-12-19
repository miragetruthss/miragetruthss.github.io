import { readFile, writeFile, mkdir, access } from "node:fs/promises";

const { STEAM_API_KEY, STEAM_ID } = process.env;
if (!STEAM_API_KEY || !STEAM_ID) {
  console.error("Missing STEAM_API_KEY or STEAM_ID");
  process.exit(1);
}

const wanted = JSON.parse(await readFile("data/games.json", "utf8"));
const wantedIds = new Set(wanted.map((g) => g.appid).filter(Boolean));

const url =
  "https://api.steampowered.com/IPlayerService/GetOwnedGames/v0001/" +
  `?key=${STEAM_API_KEY}&steamid=${STEAM_ID}` +
  "&include_appinfo=1&include_played_free_games=1&format=json";

const res = await fetch(url);
if (!res.ok) {
  console.error(`Steam API error: ${res.status}`);
  process.exit(1);
}
const owned = (await res.json()).response?.games;
if (!owned?.length) {
  console.error("No games returned. Is 'Game details' set to Public on your Steam profile?");
  process.exit(1);
}

// no timestamp in the output, so the file only changes when your data does
const out = { games: {}, lastPlayed: null };

for (const g of owned) {
  if (wantedIds.has(g.appid)) {
    out.games[g.appid] = {
      name: g.name,
      hours: Math.round((g.playtime_forever / 60) * 10) / 10,
    };
  }
}

const latest = owned
  .filter((g) => g.rtime_last_played)
  .sort((a, b) => b.rtime_last_played - a.rtime_last_played)[0];
if (latest) {
  out.lastPlayed = { appid: latest.appid, name: latest.name, at: latest.rtime_last_played };
}

await writeFile("data/steam.json", JSON.stringify(out, null, 2) + "\n");

// download cover art for listed games if we don't have it yet
const exists = (p) => access(p).then(() => true, () => false);
await mkdir("public/images/games", { recursive: true });

for (const appid of wantedIds) {
  const file = `public/images/games/${appid}.jpg`;
  if (await exists(file)) continue;
  const candidates = [
    `https://cdn.cloudflare.steamstatic.com/steam/apps/${appid}/library_600x900.jpg`,
    `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/library_600x900.jpg`,
    `https://cdn.cloudflare.steamstatic.com/steam/apps/${appid}/header.jpg`,
  ];
  for (const u of candidates) {
    try {
      const r = await fetch(u);
      if (r.ok) {
        await writeFile(file, Buffer.from(await r.arrayBuffer()));
        console.log(`cover ${appid} from ${u}`);
        break;
      }
    } catch {}
  }
}
console.log("done");