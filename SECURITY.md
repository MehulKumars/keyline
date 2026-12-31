# Security

Kulfi UI is copied into projects as source, so a hole in a part is a hole in what people build with it.

Please do not open a public issue for it. Use [report a vulnerability](https://github.com/MehulKumars/kulfi-ui/security/advisories/new) on GitHub, with the name of the part and the steps to see it. If that page does not open, write an [issue](https://github.com/MehulKumars/kulfi-ui/issues/new) that only says you found something, without the details, and you will be asked for them in private.

Of most interest: `markdown`, `code-block`, `json-view`, `file-drop`, `run-code`, the setup in `packages/setup`, which writes into projects, and the MCP server in `packages/mcp`.

Fixes go to `main`. Projects take them by adding the part again.
