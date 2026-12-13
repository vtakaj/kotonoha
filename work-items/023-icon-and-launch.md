# Work item 023: The app icon and the launch screen in the new look

## Request

Give the app an icon and a launch screen in the look of spec 013 (issue #57). The icon is still the placeholder of the project template, and the launch screen is white.

## Requirements served

- R-18 in `docs/requirements.md` (the look is not boring): the icon and the launch screen are the first things a user sees of the app, and they were left out of spec 013
- It is on the list of what is left for version 1.0 (issue #54)

## Background

Three entries for the icon were shown to the owner on 2026-12-13: (A) the 色づいた leaf on the indigo ground, (B) an indigo leaf on yellow, (C) three leaves. The owner chose A. All three used only the drawing of `src/Leaf.tsx` and the colours of `src/theme.ts`.

## What is already decided

By the owner:

1. Entry A: the green leaf with its smiling face on the indigo ground

Proposed here; the owner approves them together with the spec:

2. The launch screen is the ground colour with the same leaf in the middle, 160 points wide
3. The Android adaptive icon uses the same leaf, smaller, on the ground colour; its monochrome image is the shape of the leaf
4. The images are prepared by the assistant and kept in `specs/assets/023/`; the work copies them
