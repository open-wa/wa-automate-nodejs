# TanStack Start + shadcn/ui

This is a template for a new TanStack Start project with React, TypeScript, and shadcn/ui.

## Run Message Studio on its own

From the repository root, run `pnpm --filter @open-wa/dashboard-neo dev:message-studio`.
Open `/tools/message-studio/` on the local URL that Vite prints, usually
`http://localhost:5173`, to build a message, try the
preview, and copy the code. The editor runs in the browser.

## Adding components

To add components to your app, run the following command:

```bash
npx shadcn@latest add button
```

This will place the ui components in the `components` directory.

## Use components

To use the components in your app, import them as follows:

```tsx
import { Button } from "@/components/ui/button";
```
