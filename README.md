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
| Swordmen | 15g | 60 | 8 | 30 | Cheap fast fighter |
| Spearmen | 30g | 80 | 12 | 55 | Shielded, outranges swordsmen |
| Magikill | 60g | 70 | 15 | 120 | Ranged magic attacker |
| Giant | 100g | 300 | 30 | 40 | Slow, heavily armored tank |

Gold trickles in continuously. Pick a difficulty on the start screen:

| Difficulty | Gold/sec | Enemy stats | Enemy spawn |
|------------|----------|-------------|-------------|
| Easy | 30 | 50% | every 6–10s |
| Hard | 20 | 100% | every 3–5s |
| Impossible | 12 | 150% | every 1.5–3s |

## Questions

Optional trivia, fully player-triggered: click "Edit questions" on the
start screen (or "+ Add" in the HUD) to write multiple-choice questions —
4 options each, mark the correct one. They are stored in your browser.
During a match, click "? Ask" in the HUD to be asked a question; the
battle pauses while you answer. A correct answer earns 40 coins. After
answering you can click "Next question" to keep answering without
leaving question mode, or "Back to game" to resume. Answer options are
shuffled every time.

## Test

No automated tests yet — open in a browser and play.
