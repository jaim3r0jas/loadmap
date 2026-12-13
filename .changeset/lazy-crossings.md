---
'@loadmap/core': patch
---

Large models compile and check much faster: an evaluation finds each component's crossings only when something reads
them, and the first limit, `target` and `full` without searching every component (a check reads nothing else). With
six copies of a region in a multi-file model, a compile takes 2 s where it took 10 s; with twelve it takes 7 s where it
ran out of memory, as cached crossings no longer hold every evaluation made to find them. Every figure is the same, to
the last digit.
