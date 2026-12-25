"""The film's one formula, typeset with matplotlib's mathtext (no LaTeX needed) -> formula.png"""
import matplotlib; matplotlib.use("Agg"); import matplotlib.pyplot as plt
plt.rcParams["mathtext.fontset"] = "cm"
fig = plt.figure(figsize=(8, 2)); fig.text(.5, .5, r"$N\;=\;\left\lceil \frac{\pi}{\arctan\sqrt{m/M}}\right\rceil-1$", color="#EAF2FF", fontsize=44, ha="center", va="center")
fig.savefig("formula.png", dpi=220, transparent=True, bbox_inches="tight", pad_inches=.05)
