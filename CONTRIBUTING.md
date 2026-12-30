# Contributing

Thanks for helping improve predictiontools.directory.

## Adding or updating a tool

1. Edit `src/lib/data/tools.json` (see the schema in the README). Make targeted edits and keep the existing formatting.
2. Directory history: you don't need to do anything. When your change lands on `main`, the deploy
   workflow records the events in `src/lib/data/events/` automatically and commits them. Optionally,
   you can run the recorder yourself to preview the events:

   ```bash
   npm run events:record
   ```

   If you commit the events file with your `tools.json` change, the workflow detects it and does not
   record the same change twice. If events are missing in a pull request, CI prints a warning but
   does not block the PR.
3. Run `npm run ci` and open a pull request.

You can also suggest a tool by [opening an issue](https://github.com/tgel0/prediction-tools-directory/issues/new?template=tool_request.yml).
