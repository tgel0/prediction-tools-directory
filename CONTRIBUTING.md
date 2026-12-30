# Contributing

Thanks for helping improve predictiontools.directory.

## Adding or updating a tool

1. Edit `src/lib/data/tools.json` (see the schema in the README). Make targeted edits and keep the existing formatting.
2. Record the change in the directory history:

   ```bash
   npm run events:record
   ```

   This writes events for today to `src/lib/data/events/YYYY-MM-DD.json`. Check the summaries and commit the events file with your `tools.json` change. If you skip this step, CI prints a warning but your PR is not blocked; a maintainer can record the events.
3. Run `npm run ci` and open a pull request.

You can also suggest a tool by [opening an issue](https://github.com/tgel0/prediction-tools-directory/issues/new?template=tool_request.yml).
