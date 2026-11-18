# Designing a došašće++ task

A good task is easy to understand and start, but very hard to master. Everyone
gets the same input and submits an answer as text, rather than a program.

## Theme

- The competitive programming idea can come from any field: biology, technology, informatics,
  civil engineering, travel, logistics, music, or anything else.
- Adapt the people, objects, and setting to a Croatian Christmas story. For
  example, a biology problem about sequences can become a task about wish lists,
  a transport network can become gift delivery, and a packing problem can become
  arranging cakes in boxes.
- Theme examples include food (sarme, purica i mlinci, kolači, fritule,
  medenjaci, orahnjača, makovnjača), characters (Djed Božićnjak, vilenjaci,
  sobovi), and objects or settings (pokloni, bor, kuglice, lampice, jaslice,
  adventski vijenac, adventske kućice, božićni sajam).
- Make the rules and goals fit the story.

## Difficulty and accessibility

- A capable elementary-school pupil should understand the rules and produce a
  valid answer. Keep the ideas challenging and the explanation simple.
- Make a basic valid answer easy to construct. Finding an excellent answer
  should require insight and experimentation.
- The search space must be too large to brute-force, even with the world's
  fastest computers running for the lifetime of the universe. The elf photograph
  task is the reference example.
- A huge search space alone is not enough if a simple method finds the best
  answer.
- Decisions should affect each other, leaving room for different approaches and
  repeated improvements.
- Contestants may use any amount of computation, including GPUs and solvers.

## Competing objectives

- Use **two or more meaningful competing objectives**, with no fixed upper limit.
- Each objective must reward a different quality. Avoid duplicate measures, such
  as total and average happiness when the number of elves is fixed.
- Require **genuine tradeoffs**: improving one objective should sometimes mean
  making another worse, including among good solutions.
- Extra objectives must add useful choices without making the task hard to
  understand. Keep every objective easy to explain.
- Test approaches that target each objective separately and the combined score.
  Check that every objective matters on the actual input.

Good examples are total happiness versus the worst interaction, or total string
mismatches versus the largest mismatch count for any person.

## Input and output

- Publish one official input for everyone. Small examples explain the rules;
  they are not extra ranking inputs.
- Keep the download reasonably small, usually KB to a few MB, in plain text.
- Prefer numbers, short strings, lists, and matrices. Avoid nested separators
  and complicated formats.
- State whether line breaks matter. Use fixed columns for records and matrices,
  and one line per string. Define the allowed separators and whitespace.
- Use consistent indexing.
- Publish UTF-8 files without a BOM, with LF line endings and a final newline.
  Ask contestants to follow the same format.
- Avoid trailing spaces or tabs and extra blank lines. State any accepted
  whitespace variations explicitly; do not assume they are always harmless.
- Keep numeric ranges manageable. Huge numbers should not create unnecessary
  overflow problems.
- Prefer integers and exact calculations. Avoid floating-point precision
  problems wherever possible. If decimals are essential, clearly define the
  required precision, rounding rules, and checker tolerance.
- State all size limits. Examples must work with the real parser.

## Worked examples and clarity

- Include a small, complete example using the same rules and format as the real
  task. Use a 2×3 grid instead of a large grid, or a few short wish lists instead
  of thousands of letters.
- Show the exact input, a valid output, and what that output means. Add a diagram
  when helpful.
- Calculate every objective and the final score step by step. Explain any
  constants that depend on the example's size.
- Cover every rule and relevant special case, such as corners, edges, direction
  of preferences, ties, or unused items. Add more examples if needed.
- Show invalid answers where a rule could be misunderstood, and explain why
  they are invalid. State that sample outputs need not be unique or optimal.
- The statement and examples should stand on their own, so competitors do not
  need clarification emails to understand the rules or submission format.

## Scoring

- Reserve **0 points for invalid answers**. Every valid answer earns some points.
- Use a fixed, public formula with a theoretical maximum of **10,000 points**.
- Scale each objective to 0–1 using justified bounds, then combine them with
  published positive weights that sum to 1.
- A simple formula is `score = 1 + 9999 * combined_quality`.
- Improving an objective while keeping the others unchanged must improve the
  score. Avoid unnecessary rounding that hides progress.
- Explain if the theoretical maximum cannot be reached because the objectives
  conflict.
- Aim for **well-calibrated scoring**: weak, medium, and strong answers should
  receive meaningfully different scores. Major improvements should earn a
  meaningful increase in points.
- Avoid giving basic answers a large automatic share of the points while
  squeezing much better answers into a narrow score range. Loose theoretical
  bounds alone may not provide useful scoring.
- Aim for comparable rewards for comparable solution quality across tasks, so
  one task does not give away points that require much better work in another.
- Test the scaling and weights on weak, medium, and strong answers before
  release. Check for flat scores, ignored objectives, or an easily reached
  ceiling. Do not treat the author's best answer as a proven optimum.
- Show each objective's result alongside the total. Keep scores independent of
  other contestants' submissions.

## Checker

- Check the answer directly; do not solve the optimization problem again.
- Validate sizes, ranges, duplicates, and all task constraints before scoring.
- Use the same scoring code locally and on the server. Return clear errors.
- Produce the same result for the same answer every time.
- Aim for well under one second on modest hardware, including parsing and
  validation. Measure this on the judging setup; measure startup/network time
  separately.
- Bound time and memory use, including for malformed and maximum-size answers.
- Publish the checker. Add a simple visualizer when it helps explain results.

## Before release

- Have a younger participant explain the example and construct a valid answer
  without extra explanation. Have an independent reader check for missing rules
  and unclear cases.
- Try several approaches, from simple rules to strong search methods or solvers.
- Confirm that better ideas produce useful gains and genuine tradeoffs remain.
- Verify the checker against hand-calculated examples and invalid answers.
- Freeze the input and scoring formula before the competition starts.
