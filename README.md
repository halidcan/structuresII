# Structures II, Module A

Interactive notes for the course Structures II at Aarhus University, spring 2027. Module A is about design strategies and robustness, and it has five lessons:

| Lesson | Content |
|---|---|
| A.1 | Robustness, the Eurocode strategies, and how robustness is quantified |
| A.2 | Ties, notional removal, key elements, and types of analysis |
| A.3 | Structural form, linear analysis and the robustness index |
| A.4 | P-Δ effects, large displacements and catenary action |
| A.5 | Workshop with checklists |

**Website:** https://halidcan.github.io/structuresII/

The assignment sheets are on Brightspace. The frame on the website has 4 storeys and 3 bays. It is an example, whereas the frame in the assignment has 6 to 12 storeys and 5 bays.

| Folder | Content |
|---|---|
| `docs/` | the website. `docs/assets/frame.js` is the frame solver behind A.3 and A.4 |
| `site/` | the text of the pages, the drawings, and the script that builds the website |
| `tests/` | comparison of the frame solver with OpenSees |

Build the pages with `npm install katex` and `node site/build.js`. Run the comparison with `python tests/check_frame.py`, which needs `node` and `openseespy`.

Halid Can Yıldırım, Department of Civil and Architectural Engineering, Aarhus University
