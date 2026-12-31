# Kulfi UI Points

Full stop, comma, colon and semicolon cut out of Schibsted Grotesk (SIL Open Font License 1.1, copyright 2023 The Schibsted-Grotesk Project Authors).

Schibsted gives these marks the width of a digit when tabular figures are on, so `₹1,240.00` looks typewritten. This file has no such feature. It comes first in the font stack, so digits still line up and the marks keep their normal width.

Made with `pyftsubset <schibsted-grotesk-latin-wght-normal.woff2> --unicodes=U+2C,U+2E,U+3A,U+3B --layout-features='' --flavor=woff2`.
