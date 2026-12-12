# @open-wa/runtime-browser












## 5.15.2
<sub>2026-12-12</sub>

- *(patch)* Version bump from group with `@open-wa/core` v5.15.2

## 5.15.1
<sub>2026-12-02</sub>

- *(patch)* Version bump from group with `@open-wa/socket-client` v5.15.1

## 5.15.0
<sub>2026-11-28</sub>

- *(minor)* Version bump from group with `@open-wa/client` v5.15.0, `@open-wa/schema` v5.15.0

## 5.14.2
<sub>2026-11-26</sub>

- *(patch)* Version bump from group with `@open-wa/client` v5.14.2, `@open-wa/driver-lightpanda` v5.14.2, `@open-wa/schema` v5.14.2, `@open-wa/socket-client` v5.14.2, `@open-wa/stickers` v5.14.2, `@open-wa/wa-automate-types-only` v5.14.2

## 5.14.1
<sub>2026-11-26</sub>

- *(patch)* Version bump from group with `@open-wa/core` v5.14.1

## 5.14.0
<sub>2026-11-26</sub>

- *(minor)* Version bump from group with `@open-wa/client` v5.14.0, `@open-wa/schema` v5.14.0, `@open-wa/stickers` v5.14.0

## 5.13.0
<sub>2026-11-25</sub>

- *(minor)* Version bump from group with `@open-wa/client` v5.13.0, `@open-wa/schema` v5.13.0

## 5.12.1
<sub>2026-11-23</sub>

- *(patch)* Version bump from group with `@open-wa/core` v5.12.1

## 5.12.0
<sub>2026-11-23</sub>

- *(minor)* Version bump from group with `@open-wa/config` v5.12.0, `@open-wa/mcp` v5.12.0, `@open-wa/wa-automate` v5.12.0

## 5.11.1
<sub>2026-11-22</sub>

- *(patch)* Version bump from group with `@open-wa/core` v5.11.1

## 5.11.0
<sub>2026-11-20</sub>

- *(minor)* Version bump from group with `@open-wa/config` v5.11.0, `@open-wa/mcp` v5.11.0, `@open-wa/schema` v5.11.0

## 5.10.0

- Align the public package version with the OpenWA 5.10.0 release.



## 5.0.2
<sub>2026-10-12</sub>

- [#3521](https://github.com/open-wa/wa-automate-nodejs/pull/3521)  *(patch)*
  Remove browser downloads during CLI installation, prefer installed Chrome, and prompt for Chrome, Chromium or Lightpanda when a browser is missing. Explicit browser flags provision on demand and reuse persistent per-user caches on subsequent runs.

  Use stable Effect v4 for provisioning locks, temporary files, download retries and browser preference validation, and update the Effect package family together.

## 5.0.1
<sub>2026-09-29</sub>

- [#3453](https://github.com/open-wa/wa-automate-nodejs/pull/3453)  *(patch)* Thanks [@smashah](https://github.com/smashah)!
  Keep local Bun development on TypeScript source while publishing entry points that resolve the distributed files. npm packages no longer inherit workspace-only source conditions.

## 5.0.0

### Patch Changes

- Updated dependencies []:
  - @open-wa/runtime-core@5.0.0
