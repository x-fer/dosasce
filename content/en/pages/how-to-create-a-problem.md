---
title: "How to create a problem for došašće++"
description: "Eight rules, a few tips and a recipe for your own Christmas optimisation problem."
---

Every year something goes wrong for Santa. One year the sleighs are overloaded, the next the lights are tangled. Those troubles become došašće++ problems, and if you know another one, help us turn it into a problem.

A good problem is easy to explain and easy to score your first points on. Nobody knows the perfect answer, including the author.

Every problem must follow the eight rules. The tips below them are optional. Our best problems followed almost all of them.

## What a problem looks like

Everyone gets the same input file and sends back an answer as text until the competition ends. A public formula turns the answer into points, from 1 to 100,000. Only the answer is checked, so any language or tool is allowed. Pen and paper too.

## Eight rules

::advent-rule{n="1" title="A Christmas story"}
Santa, elves, Advent in Zagreb, fairy lights, sarma, fritule. The story is there to make the rules easier to remember.
::

::advent-rule{n="2" title="Nobody knows the best answer"}
There are too many possible answers for anyone to try them all, and ready-made solvers must not quickly reach a result that stops improving. If you can solve your own problem completely in one evening, so can everyone else.
::

::advent-rule{n="3" title="Every well-formed answer counts"}
An answer in the right format always scores points. Use penalties that lower the score instead of hard limits.
::

::advent-rule{n="4" title="A simple, clear format"}
Input and answer are plain text with simply separated values. The statement says how many rows and columns there are, what is what and which range the numbers are in, without unnecessary special rules. A beginner reads and writes them in a few lines of code.
::

::advent-rule{n="5" title="Public formula and tester"}
The scoring formula is in the statement. The problem comes with a tester anyone can run at home to see what their answer is worth before submitting.
::

::advent-rule{n="6" title="First points in a minute"}
The simplest answer, like all zeros or numbers in order, already earns real points.
::

::advent-rule{n="7" title="Primary school maths"}
Addition, multiplication, largest and smallest. Decimals are fine if the statement says how they are rounded.
::

::advent-rule{n="8" title="Always room to improve"}
Your best answer is far from 100,000 points, and every slightly better answer earns slightly more. That keeps the leaderboard moving until the last day.
::

## Tips

- Goals that pull in opposite directions. There can be two or more. Improving one usually hurts another. They can be a total and a worst case, or quality and cost. Keeping all of them good at the same time is hard.
- A small input file. A few MB at most, and smaller is even better.
- A short story and a small example. A story of at most 150 words and a tiny example worked out to the end.
- Fresh eyes. Give the statement to someone who hasn't seen the problem. If they can build a valid answer from the text alone, the text is good.
- Try to break it. Spend an evening attacking the problem with off-the-shelf tools such as CP-SAT, Gurobi and LKH. If they quickly reach a result that stops improving, the problem is practically solved and needs to change.

## From the archive

What worked well:

- [Priority Wish Lists (2024)](/en/2024/1). The most common letter at each position gives good points right away, and the worst-served list stayed a challenge until the end.
- [The Great Christmas Elf Photo (2025)](/en/2025/1). Every arrangement is valid and swapping two elves is fast, and the unhappiest pair was hard to rescue.

What we would do differently today:

- [Santa's Sleighs (2025)](/en/2025/2). With one goal, search quickly got close to the best result, so decimals decided the ranking. A second goal would have spread contestants out more.
- [Elves (2023)](/en/2023/3). The best strategy was close to a formula, so the top of the leaderboard was very tight.
- [Santa's Present Delivery (2025)](/en/2025/3). A simpler answer format and a penalty instead of 0 points for an overloaded sleigh would have made it easier for contestants.
- [Advent in Zagreb (2024)](/en/2024/2). With a public formula and tester, more contestants would have made it to the end.

## Where to find ideas

Take any hard problem from any field. It can come from chemistry, biology, physics, traffic, music or anything else. Then play with it and dress it up for Christmas. Unusual combinations often make the best problems.

## Recipe

Ingredients:

- the statement (.md) with the story, input, output, scoring and a small example
- `input.txt` and the generator that makes it (fixed seed)
- `tester.py` that reads the input and the answer, checks everything and prints the score in under a second
- a cover image
- notes on what you tried (simplest, greedy, best) and how many points each got

Steps:

1. Describe the idea in one paragraph. Write the story, what an answer looks like and what is scored.
2. Build a prototype: generator, tester and three solutions (simplest, greedy, simulated annealing).
3. Try to break it and tune the scoring until it is fair.
4. Write the statement and show it to fresh eyes.
5. Send everything to [dosasce@xfer.hr](mailto:dosasce@xfer.hr).

We can't wait to see your idea. The elves are already putting the kettle on. 🎄
