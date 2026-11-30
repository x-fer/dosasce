---
title: "How to create a problem for došašće++"
description: "Eight rules, a few tips and a recipe for your own Christmas optimisation problem."
---

A good došašće++ problem is easy to explain and easy to score your first points on. Nobody knows the perfect answer, including the author.

Every problem must follow the eight rules. The tips below them are optional. Our best problems followed almost all of them.

## What a problem looks like

Everyone gets the same input file and sends back an answer as text until the competition ends. A public formula turns the answer into points, from 1 to 100,000. Only the answer is checked, so any language or tool is allowed. Pen and paper too.

## Eight rules

::advent-rule{n="1" title="A Christmas story"}
Santa, elves, Advent in Zagreb, fairy lights, sarma, fritule. The story is there to make the rules easier to remember.
::

::advent-rule{n="2" title="Nobody knows the best answer"}
There are too many possible answers for anyone to try them all, and ready-made solvers must not reach the perfect one. If you can solve your own problem completely in one evening, so can everyone else.
::

::advent-rule{n="3" title="Every well-formed answer counts"}
An answer in the right format always scores points. Use penalties that lower the score instead of hard limits.
::

::advent-rule{n="4" title="An exact format"}
Input and output are described down to the last space. The statement says how many lines there are, what goes on each one and which range the numbers are in. A beginner reads and writes them in a few lines of code.
::

::advent-rule{n="5" title="Public formula and tester"}
The scoring formula is in the statement. The problem comes with a tester anyone can run at home to see what their answer is worth before submitting.
::

::advent-rule{n="6" title="First points in 10 minutes"}
The simplest answer, like all zeros or numbers in order, already earns real points.
::

::advent-rule{n="7" title="Primary school maths"}
Addition, multiplication, largest and smallest. Decimals are fine if the statement says how they are rounded.
::

::advent-rule{n="8" title="Always room to improve"}
Your best answer is far from 100,000 points, and every slightly better answer earns slightly more. That keeps the leaderboard moving until the last day.
::

## Tips

- Two goals that pull against each other. A total plus a worst case works best, e.g. the total happiness of all elves and the happiness of the unhappiest pair. The total is easy to improve. Rescuing the unhappiest pair at the same time is much harder.
- Small change, fast scoring. If swapping two elves only changes their neighbours, a program can try millions of changes per second.
- A one-line answer. A string of letters or a list of numbers. Less nesting means fewer mistakes.
- A small input file. Up to about 300 KB.
- A short story and a small example. A story of at most 150 words and a tiny example worked out to the end.
- Fresh eyes. Give the statement to someone who hasn't seen the problem. If they can build a valid answer from the text alone, the text is good.
- Try to break it. Spend an evening attacking the problem with off-the-shelf tools such as CP-SAT, Gurobi and LKH. If they get close to perfect, change the problem.

## From the archive

These worked:

- [Priority Wish Lists (2024)](/en/2024/1). The most common letter at each position gives good points right away. The worst-served list stayed hard until the end.
- [The Great Christmas Elf Photo (2025)](/en/2025/1). Every arrangement is valid and swapping two elves is fast. The unhappiest pair was hard to rescue.

These didn't:

- [Santa's Sleighs (2025)](/en/2025/2). One goal, and a simple search got almost perfect in seconds. Decimals decided the ranking.
- [Elves (2023)](/en/2023/3). The best strategy was nearly a formula, so the top three were almost tied.
- [Santa's Present Delivery (2025)](/en/2025/3). The answer was nested, the second goal came for free and an overloaded sleigh scored 0.
- [Advent in Zagreb (2024)](/en/2024/2). There was no public formula or tester. Only 11 contestants made it to the end.

## Where to find ideas

Many Christmas rushes hide a hard problem.

- Advent market stalls. Who stands next to whom, when some neighbours get along and some can't stand each other.
- Santa's route through the neighbourhoods. A normal route, except left turns take longer.
- One oven, a hundred orders. Every temperature change takes time, and the cakes must be ready on time.
- Green wave. Timing traffic lights so sleighs wait as little as possible.
- Sleigh radios. Many sleighs share a few channels, and neighbours interfere.
- Gingerbread mosaic. A portrait of Santa built from thousands of cookies in different shades.

Kaggle runs a Santa competition every year with similar problems.

## Recipe

Ingredients:

- the statement in Croatian (.md) with the story, input, output, scoring and a small example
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
