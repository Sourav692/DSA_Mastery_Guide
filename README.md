# DSA Mastery Guide

178 data structures and algorithms lessons in Bengali and English, with dry runs, Python notebooks and a NeetCode 150 tracker.

**Live site:** https://sourav692.github.io/DSA_Mastery_Guide/

| Track | Courses | Lessons |
| --- | --- | --- |
| Core patterns | Arrays & Hashing, Two Pointers, Sliding Window, Stack, Binary Search | 33 |
| Trees and tries | DFS, BFS, BST, Serialization, Tree DP, Trie | 43 |
| Graphs | Traversal, Grids, Topological Order, Union-Find, Shortest Paths, Spanning Trees | 16 |
| Applied patterns | Heap, Advanced Graphs, Greedy, Intervals | 27 |
| Algorithm patterns | Linked List, Backtracking, 1-D DP, 2-D DP, Bit Manipulation, Math & Geometry | 59 |

## Preview locally

```sh
python3 -m http.server
```

Open http://localhost:8000.

## Add a course

1. Put the course in a numbered folder inside its track, for example `Core_Patterns/06_Linked_List/`. It needs an `index.html` that links to its `module-N.html` pages.
2. Run `python3 tools/build_site.py`. It updates the homepage index, adds the shared theme to new pages and checks every internal link. To give a course a problem tracker, first list its modules and their questions in `tools/problem_map.json`.
3. Push to `main`. GitHub Pages publishes the repository root.

Colours and fonts for every page live in `assets/site.css`. The fonts (Radio Canada, Radio Canada Big, Anek Bangla) are under the SIL Open Font License.
