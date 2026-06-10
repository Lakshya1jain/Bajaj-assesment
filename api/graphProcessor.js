

const USER_ID = "LakshyaJain_15062004"; // ← REPLACE with your actual user_id
const EMAIL_ID = "lakshya.jain.btech2023@sitpune.edu.in";   // ← REPLACE with your actual email
const ENROLLMENT = "23070122124";      // ← REPLACE with your enrollment number

const VALID_EDGE = /^[A-Z]->[A-Z]$/;

function parseAndValidate(edges) {
  const invalid = [];
  const duplicateSet = new Set();
  const seenEdges = new Set();
  const valid = [];
  const duplicate_edges = [];

  for (let raw of edges) {
    if (typeof raw !== "string") { invalid.push(String(raw)); continue; }
    const entry = raw.trim();

    // Validate format
    if (!VALID_EDGE.test(entry)) {
      invalid.push(raw); // push original (trimmed or not per rules: trim first then validate)
      continue;
    }

    // Self-loop
    const [parent, child] = entry.split("->"); 
    if (parent === child) { invalid.push(raw); continue; }

    // Duplicate check
    if (seenEdges.has(entry)) {
      if (!duplicateSet.has(entry)) {
        duplicate_edges.push(entry);
        duplicateSet.add(entry);
      }
      continue;
    }

    seenEdges.add(entry);
    valid.push({ parent, child, raw: entry });
  }

  return { valid, invalid_entries: invalid, duplicate_edges };
}

function buildTrees(validEdges) {
  // adjacency list & parent tracking
  const children = {}; // node -> [child, ...]
  const parentOf = {};  // child -> first parent
  const allNodes = new Set();

  for (const { parent, child } of validEdges) {
    allNodes.add(parent);
    allNodes.add(child);
    if (!children[parent]) children[parent] = [];

    // Diamond rule: first encountered parent wins
    if (parentOf[child] === undefined) {
      parentOf[child] = parent;
      children[parent].push(child);
    }
    // silently discard if child already has a parent
  }

  // Find roots: nodes never appearing as child
  const roots = [...allNodes].filter(n => parentOf[n] === undefined).sort();

  // Group nodes into connected components
  const visited = new Set();
  const hierarchies = [];

  function getComponent(start) {
    const comp = new Set();
    const stack = [start];
    while (stack.length) {
      const n = stack.pop();
      if (comp.has(n)) continue;
      comp.add(n);
      for (const c of (children[n] || [])) stack.push(c);
    }
    return comp;
  }

  // Process root-reachable trees first
  for (const root of roots) {
    if (visited.has(root)) continue;
    const comp = getComponent(root);
    comp.forEach(n => visited.add(n));

    const cycleInfo = detectCycle(root, children, comp);
    if (cycleInfo.hasCycle) {
      hierarchies.push({ root, tree: {}, has_cycle: true });
    } else {
      const tree = buildNestedTree(root, children);
      const depth = calcDepth(root, children);
      hierarchies.push({ root, tree, depth });
    }
  }

  // Handle orphan cycles (no root — pure cycles)
  const orphans = [...allNodes].filter(n => !visited.has(n)).sort();
  while (orphans.length) {
    // find component of first orphan
    const start = orphans.shift();
    if (visited.has(start)) continue;

    const comp = getComponent(start);
    comp.forEach(n => visited.add(n));

    // Remove processed from orphans
    for (let i = orphans.length - 1; i >= 0; i--) {
      if (comp.has(orphans[i])) orphans.splice(i, 1);
    }

    // Lexicographically smallest node is root
    const root = [...comp].sort()[0];
    hierarchies.push({ root, tree: {}, has_cycle: true });
  }

  return hierarchies;
}

function detectCycle(root, children, comp) {
  const WHITE = 0, GRAY = 1, BLACK = 2;
  const color = {};
  comp.forEach(n => color[n] = WHITE);

  function dfs(node) {
    color[node] = GRAY;
    for (const child of (children[node] || [])) {
      if (!comp.has(child)) continue;
      if (color[child] === GRAY) return true;
      if (color[child] === WHITE && dfs(child)) return true;
    }
    color[node] = BLACK;
    return false;
  }

  return { hasCycle: dfs(root) };
}

function buildNestedTree(node, children) {
  const obj = {};
  for (const child of (children[node] || [])) {
    obj[child] = buildChildTree(child, children);
  }
  return { [node]: obj };
}

function buildChildTree(node, children) {
  const obj = {};
  for (const child of (children[node] || [])) {
    obj[child] = buildChildTree(child, children);
  }
  return obj;
}

function calcDepth(node, children) {
  let max = 0;
  for (const child of (children[node] || [])) {
    max = Math.max(max, calcDepth(child, children));
  }
  return 1 + max;
}

function buildSummary(hierarchies) {
  const trees = hierarchies.filter(h => !h.has_cycle);
  const cycles = hierarchies.filter(h => h.has_cycle);

  let largest = null;
  for (const t of trees) {
    if (
      !largest ||
      t.depth > largest.depth ||
      (t.depth === largest.depth && t.root < largest.root)
    ) {
      largest = t;
    }
  }

  return {
    total_trees: trees.length,
    total_cycles: cycles.length,
    largest_tree_root: largest ? largest.root : "",
  };
}

function processGraph(edges) {
  const { valid, invalid_entries, duplicate_edges } = parseAndValidate(edges);
  const hierarchies = buildTrees(valid);
  const summary = buildSummary(hierarchies);

  return {
    user_id: USER_ID,
    email_id: EMAIL_ID,
    enrollment_number: ENROLLMENT,
    hierarchies,
    invalid_entries,
    duplicate_edges,
    summary,
  };
}

module.exports = { processGraph };
