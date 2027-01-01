-- Read in openwa-docs-feedback. The last seven complete UTC days exclude today.
-- Each source ends with the page language. These counts describe actions, not users.
WITH totals AS (
  SELECT source,
    SUM(CASE WHEN event = 'guide_open' THEN total ELSE 0 END) AS opens,
    SUM(CASE WHEN event = 'studio_result' THEN total ELSE 0 END) AS results,
    SUM(CASE WHEN event = 'studio_example_click' THEN total ELSE 0 END) AS examples,
    SUM(CASE WHEN event = 'studio_zip_click' AND setup = 'reply' THEN total ELSE 0 END) AS reply_zip_clicks,
    SUM(CASE WHEN event = 'studio_command_copy' AND setup = 'reply' THEN total ELSE 0 END) AS reply_command_copies,
    SUM(CASE WHEN event = 'studio_zip_click' AND setup = 'send' THEN total ELSE 0 END) AS send_zip_clicks,
    SUM(CASE WHEN event = 'studio_command_copy' AND setup = 'send' THEN total ELSE 0 END) AS send_command_copies,
    SUM(CASE WHEN event = 'guide_next_step_click' AND target IN ('sdk', 'easy_api', 'quickstart', 'docker') THEN total ELSE 0 END) AS setup_clicks,
    SUM(CASE WHEN event = 'guide_next_step_click' AND target = 'pricing' THEN total ELSE 0 END) AS pricing_clicks,
    SUM(CASE WHEN event = 'guide_next_step_click' AND target = 'voice_converter' THEN total ELSE 0 END) AS voice_converter_clicks,
    SUM(CASE WHEN event = 'guide_next_step_click' AND target = 'voice_note' THEN total ELSE 0 END) AS voice_recipe_clicks,
    SUM(CASE WHEN event = 'guide_next_step_click' AND target = 'sound_studio' THEN total ELSE 0 END) AS studio_clicks,
    SUM(CASE WHEN event = 'guide_next_step_click' AND target = 'sticker_reply' THEN total ELSE 0 END) AS sticker_recipe_clicks,
    SUM(CASE WHEN event = 'checkout_continue' THEN total ELSE 0 END) AS checkout_submissions
  FROM docs_growth_daily
  WHERE day >= date('now', '-7 days') AND day < date('now') AND instr(source, ':') > 0
  GROUP BY source
)
SELECT *, ROUND(100.0 * examples / NULLIF(results, 0), 1) AS examples_per_100_results
FROM totals ORDER BY opens DESC, source;
