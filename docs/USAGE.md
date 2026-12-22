# Using Aditzeb for LLM Harness

This guide walks through installing the bundle, changing seasons, opening the orchestration dropdown, and delegating work through the local CLI.

## 1. Install

1. Clone or download this repository to a folder you will keep:
   ```sh
   git clone https://github.com/aditzeb/aditzeb-llm-harness.git
   ```
2. Open LLM Harness and go to **Plugins → Add plugin**.
3. Choose the `aditzeb-llm-harness` folder. The bundle manifest is `package.json`; there is no build step.
4. Confirm the **Aditzeb for LLM Harness** card appears under Installed plugins and is enabled.
5. If you already installed an earlier copy, update it by pulling this repository and using **Plugins → Refresh** (or disable and re-enable the bundle).

The sidebar should now read **Aditzeb for LLM Harness** and the interface should take on the season saved in your settings (Winter by default).

### Before you start

- The local `agy` CLI must be installed and signed in. Check with `agy login --status`.
- If you use the local `agy-byom` gateway, start it. The default endpoint is `http://127.0.0.1:24180`.
- No API key is stored in this plugin. Authentication belongs to the installed CLI and gateway.

## 2. Choose a season

Open **Settings** from the application menu (or press `Ctrl+,`), select **Aditzeb** in the left column, and find **Appearance** at the top.

![Aditzeb Appearance settings with four season cards](assets/settings.png)

Choose one of the four cards:

| Choice | Palette | Ambient layer |
| --- | --- | --- |
| **Winter** | Deep spruce and arctic blue | falling snow crystals |
| **Spring** | Aubergine plum and blossom pink | fluttering petals |
| **Summer** | Lagoon teal and sun gold | slow rising motes |
| **Autumn** | Cedar smoke and amber | drifting, turning leaves |

The palette, accent colors, and canvas particles switch together. The choice autosaves in the bundle row's `theme` configuration and survives a restart. If **Reduce motion** is enabled on your system, particles appear as a still frame and chat arrival animation is disabled.

Close Settings with the `X` (or `Escape`) when you are done. Returning to a conversation shows the snow, petals, motes, or leaves across the window.

<p align="center">
  <img src="assets/seasons.gif" alt="Animated preview of the four Aditzeb themes" width="820">
</p>

## 3. Select a model

Open the composer's model menu and choose any model under **Aditzeb**. The list is discovered from `agy models`; 29 entries were available in the reference setup, and the list may change with your local CLI and gateway configuration.

The **Aditzeb** row at the bottom of the model menu opens the orchestration dropdown. An ordinary chat turn uses the exact model you pick in the composer.

## 4. Adjust the orchestration dropdown

Click **Aditzeb orchestration** in the model menu to open the compact dropdown:

![Aditzeb orchestration dropdown](assets/dropdown.png)

- **Orchestrator model** — plans the work and reviews the result.
- **Executor model** — carries out the plan: searches, edits, builds, and tests.
- **Delegation default** — what `aditzeb_run` uses when no strategy is given:
  - `Single` — one CLI turn with the orchestrator model.
  - `Orchestrator` — the CLI plans, hands execution to the chosen executor, and reviews progress.
  - `Swarm` — the CLI's named workers, shared board, and verifier; this consumes quota faster.
- **Full access for the CLI** — when enabled, delegated runs pass the CLI's skip-permissions flag and run its own tools without per-call host prompts. The host transcript records the final answer, not each CLI tool call. Read the amber caution in the dropdown before enabling it.

Every change is written through the host config editor. The footer's **Refresh** action rereads model and sign-in status from the local CLI; it is not required for normal use.

The same orchestrator, executor, strategy, and access values are available in the **Aditzeb** settings page below the theme picker.

## 5. Delegate with `aditzeb_run`

Ask the agent to delegate a self-contained task. For example:

> Use `aditzeb_run` with `strategy: "orchestrator"` to add and test a small unit test for this module. Return the commands you ran and the result.

The tool returns the CLI's final report. Supported strategies are `single`, `orchestrator`, and `swarm`. Swarm tasks are passed on the command line, so very large briefs (over 24,000 characters) are refused.

## 6. Settings and status

The **Aditzeb** settings page also contains:

- **Orchestrator settings** — the same models and delegation default as the dropdown.
- **Execution** — the full-access switch and its caution.
- **Local CLI bridge** — gateway health, model count, account sign-in status, model source, and the loopback URL.

Use **Refresh** in the bridge card if sign-in or gateway status looks stale. The status strip below the composer also refreshes every 20 seconds.

## 7. Disable or uninstall

- **Temporarily disable:** turn off **Aditzeb for LLM Harness** in **Plugins**. The original host palette is restored.
- **Remove:** delete the bundle from Plugins. Settings remain in your host profile until you remove the bundle row (or clear its config), and no credentials are involved.

## Troubleshooting

- **No Aditzeb group in the model menu:** open **Aditzeb** settings and check **Local CLI bridge**, or run `agy-byom status --json` and `agy login --status` in a terminal.
- **Login error:** sign in again with `agy login --browser` or `agy login --no-browser` as described by `agy --help`.
- **Gateway offline:** start `agy-byom`, then use **Refresh** in the bridge card.
- **Theme does not change:** wait for the **Saved** notice under the settings heading, then close and reopen Settings.
- **Motion concerns:** enable your system's reduced-motion setting; the plugin respects it for both CSS motion and the canvas layer.

For deeper implementation notes and limits, see [DETAIL.md](DETAIL.md) and [ARCHITECTURE.md](ARCHITECTURE.md).
