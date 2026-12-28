// Автономная мини-игра для GitHub Pages. Координаты и длительность
// перелётов не зависят от разрешения экрана или ориентации устройства.
const sectors = [
  {
    worlds: [[13,52,34],[87,46,19],[40,20,6],[60,79,8],[50,49,12]],
    routes: [[0,2],[0,3],[0,4],[2,4],[3,4],[2,1],[3,1],[4,1]],
    delay: 5.6, interval: 4.6
  },
  {
    worlds: [[10,51,32],[90,49,27],[30,23,7],[70,77,7],[50,51,13],[31,79,5],[69,21,5]],
    routes: [[0,2],[0,5],[2,4],[2,6],[5,4],[5,3],[6,4],[4,3],[6,1],[3,1]],
    delay: 3.8, interval: 3
  },
  {
    worlds: [[10,48,36],[90,52,34],[26,19,6],[74,81,6],[50,50,10],[25,78,9],[75,22,9],[51,15,4],[49,85,4]],
    routes: [[0,2],[0,5],[0,4],[2,7],[2,4],[5,8],[5,4],[4,7],[4,8],[4,6],[4,3],[4,1],[6,7],[6,1],[8,3],[3,1]],
    delay: 2.5, interval: 2
  }
];

const PLAYER = 1, RIVAL = 2;
const STEP = 1 / 60;
function startSector(index) {
  const map = sectors[index];
  const nodes = map.worlds.map(([x,y,count], i) => ({
    x, y, count, team: i < 2 ? i+1 : 0, built: 0, links: []
  }));
  for (const [a,b] of map.routes) {
    nodes[a].links.push(b);
    nodes[b].links.push(a);
  }
  return {index, map, nodes, fleets: [], time: 0, next: map.delay, winner: 0, live: false};
}

function send(game, team, from, to, percent) {
  const a = game.nodes[from], b = game.nodes[to];
  if (game.winner || !a || a.team !== team || !a.links.includes(to) || a.count < 2) return false;
  const count = Math.min(a.count-1, Math.floor(a.count * percent / 100));
  if (count < 1) return false;
  a.count -= count;
  const duration = 0.6 + Math.hypot(a.x-b.x, (a.y-b.y)*0.56) * .055;
  game.fleets.push({from, to, team, count, duration, elapsed: 0});
  game.live = true;
  return true;
}

function counterattack(game) {
  // ИИ оценивает защиту с учётом уже отправленных кораблей.
  let best = -Infinity, origin, target;
  for (let i = 0; i < game.nodes.length; i++) {
    const a = game.nodes[i];
    if (a.team !== RIVAL || a.count < 6) continue;
    for (const j of a.links) {
      const b = game.nodes[j];
      let score = a.count * .7 - b.count;
      if (b.team === RIVAL) {
        if (!b.links.some(k => game.nodes[k].team !== RIVAL)) continue;
        score -= 10;
      } else if (b.team === PLAYER) score += 4;
      for (const f of game.fleets) {
        if (f.to === j && f.team === RIVAL) score -= f.count;
      }
      if (score > best) { best = score; origin = i; target = j; }
    }
  }
  if (best >= -2) {
    send(game, RIVAL, origin, target, 72);
    return;
  }
  // Если оборона упёрлась в предел производства, соберём ударную
  // группу из нескольких гарнизонов на границе с игроком.
  for (let i = 0; i < game.nodes.length; i++) {
    const a = game.nodes[i];
    if (a.team !== RIVAL || a.count < 60) continue;
    for (const j of a.links) {
      const b = game.nodes[j];
      if (b.team === RIVAL && b.links.some(k => game.nodes[k].team === PLAYER)) {
        send(game, RIVAL, i, j, 80);
        return;
      }
    }
  }
}

function tick(game, onArrival) {
  if (!game.live || game.winner) return;
  game.time += STEP;
  let alive = 0;
  for (const n of game.nodes) {
    if (n.team && n.count < 99) {
      n.built += STEP * (n.team === PLAYER ? 1.35 : 1.1 + game.index * .125);
      if (n.built >= 1) { n.count++; n.built -= 1; }
    }
  }
  for (let i = game.fleets.length-1; i >= 0; i--) {
    const f = game.fleets[i];
    f.elapsed += STEP;
    if (f.elapsed < f.duration) {
      alive |= f.team;
      continue;
    }
    const n = game.nodes[f.to], previous = n.team;
    if (previous === f.team) n.count += f.count;
    else {
      n.count -= f.count;
      if (n.count < 0) {
        n.team = f.team;
        n.count = -n.count;
        n.built = 0;
      }
    }
    game.fleets.splice(i, 1);
    onArrival?.(f, n.team !== previous);
  }
  // Оставшийся в полёте флот может вернуть последнюю планету.
  for (const n of game.nodes) alive |= n.team;
  if (alive !== (PLAYER | RIVAL)) game.winner = alive;
  if (!game.winner && game.time >= game.next) {
    counterattack(game);
    game.next += game.map.interval;
  }
}
