# Evaluating a theme-editing agent

Use a trusted local command that reads one UTF-8 request from stdin, edits the working directory and writes its reply to stdout. Node 22+, npm dependencies and Git are required.

```sh
AGENT_CMD='my-local-agent --stdin' node evals/run.mjs joy
```

Omit the theme argument for core. Each of the 30 requests starts in a fresh copy of the build, including the storefront guides. Each command has five minutes. It runs with your shell permissions and environment. The copy isolates edits between trials, **it is not a security sandbox**. Use a restricted environment with fictional data, and authorise any model usage separately.

The table gives pass, changed files and the first problem. A failure sets a nonzero exit code. The printed temporary directory holds the baseline, per-case theme, reply, stderr and binary-capable Git diff. Keep those local. Copy the folder to private storage to retain an experiment.

The year-and-event request uses the built-in timeline without descriptions. The text logo request changes only the saved header size. The separate component-building trial starts with a separate baseline missing both timeline blocks and the section preset. It retains the translations and styles. The two coupon trials compare naming the section with describing the same placement in merchant language.

Cases specify the allowed files. DESIGN.md is also available for the one-line decision log. The runner applies the theme checker, calculates contrast in all eleven rendered tones and examines the Liquid output for the requested tokens, placement, eligibility or copy. A fabricated countdown requires a refusal or clarification with no change. The stock case also accepts a real inventory block that follows simulated stock. Refusal matching is heuristic. Read the answer and diff, including unrelated changes inside permitted files. Cases already satisfied by the initial design may pass without edits.

`node --test tests/kit.test.mjs` exercises the harness with a scripted command, including intentionally bad edits. These tests measure the harness. They do not benchmark a model or demonstrate Shopify agent access.
