# SIT Full Stack Engineering Challenge — Graph Hierarchy API

A REST API + frontend that processes directed graph edge lists and returns structured hierarchy insights.

## Features
- `POST /api/graph` — validates edges, builds trees, detects cycles, returns full hierarchy
- Frontend SPA with tree visualizer, summary cards, and error handling
- Fully spec-compliant: invalid entries, duplicate detection, diamond rule, cycle detection, depth calculation

---

## 🚀 Deployment (Vercel — recommended)

### Step 1 — Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/sit-graph-api.git
git push -u origin main
```

### Step 2 — Deploy to Vercel
1. Go to [vercel.com](https://vercel.com) → **New Project**
2. Import your GitHub repo
3. Framework preset: **Other**
4. Leave all settings as default → click **Deploy**
5. Your URLs will be:
   - **Frontend**: `https://your-project.vercel.app`
   - **API**: `https://your-project.vercel.app/api/graph`

---

## 🛠 Local Development

```bash
npm install
npm run dev        # uses nodemon, auto-restarts on changes
# OR
npm start          # production mode
```

Open `http://localhost:3000`

---

## ⚠️ Before Submitting

Edit `api/graphProcessor.js` — replace the placeholder credentials at the top:

```js
const USER_ID    = "yourname_ddmmyyyy";   // e.g. "johndoe_17091999"
const EMAIL_ID   = "your@university.edu";
const ENROLLMENT = "21BCEXXXX";
```

---

## API Reference

### POST /api/graph

**Request**
```json
{ "edges": ["A->B", "A->C", "B->D", "X->Y", "Y->Z", "Z->X"] }
```

**Response**
```json
{
  "user_id": "johndoe_17091999",
  "email_id": "john.doe@university.edu",
  "enrollment_number": "21BCE1001",
  "hierarchies": [
    { "root": "A", "tree": { "A": { "B": {}, "C": {} } }, "depth": 2 },
    { "root": "X", "tree": {}, "has_cycle": true }
  ],
  "invalid_entries": [],
  "duplicate_edges": [],
  "summary": {
    "total_trees": 1,
    "total_cycles": 1,
    "largest_tree_root": "A"
  }
}
```

---

## Tech Stack
- **Backend**: Node.js + Express
- **Frontend**: Vanilla HTML/CSS/JS (no framework, zero dependencies)
- **Hosting**: Vercel
