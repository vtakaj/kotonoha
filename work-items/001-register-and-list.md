# Work item 001: Registering one phrase shows it in the list, and it remains after a reload

## Request

When one pair of native language (Japanese) and the language being learned (English) is entered and registered, it appears in the list. It is still there after the page is reloaded.

## Background

The first item. The thinnest feature, to confirm that the screen, saving, and E2E connect end to end.

## What is already decided

- Data stays on the device (IndexedDB)
- Saving goes through the gateway in `src/storage/`
- Bulk registration by pasting a table, the practice screen, and editing and deleting are not built in this item
