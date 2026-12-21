# Stick War

A small 2D stick-figure strategy game in the browser. Train soldiers with
gold, they march across the field and fight. First to reach the enemy
base wins.

## Run

```bash
cd projects/stick-war
npx serve .          # or: python3 -m http.server 8080
```

Open the printed local URL in a browser.

## Units

| Unit | Cost | Health | Damage | Range | Notes |
|------|------|--------|--------|-------|-------|
| Swordsman | 25g | 60 | 8 | 30 | Fast, cheap |
| Spearman | 40g | 80 | 12 | 55 | Outranges others |
| Sword Wrath | 60g | 150 | 20 | 35 | Tanky heavy hitter |

Gold trickles in continuously. Pick a difficulty on the start screen:

| Difficulty | Gold/sec | Enemy stats | Enemy spawn |
|------------|----------|-------------|-------------|
| Easy | 30 | 50% | every 6–10s |
| Hard | 20 | 100% | every 3–5s |
| Impossible | 12 | 150% | every 1.5–3s |

## Test

No automated tests yet — open in a browser and play.
