# Work item 081: The set sheet stays above the keyboard on Android

## Request

#326: on an Android phone, the sheet 新しいフレーズ集 opens with the keyboard over its name field, so the name cannot be typed. The sheet should rise with the keyboard so the field stays in sight.

## Decisions

1. The sheet already sits in a `KeyboardAvoidingView`, but its `behavior` is `undefined` off iOS, so on Android it does nothing. The app runs edge to edge on Android (Expo SDK 58), where the window is not resized for the keyboard, so the view must lift the sheet itself. Use `padding` on both platforms.
2. The add, paste and edit screens put their fields at the top of a scroll view, so the keyboard does not cover them; they are left as they are. Only the set sheet is a bottom sheet with fields.
