# Accessibility tree of practice on the iOS simulator (Release build of the patch)

Build of `work-items/122-hidden-answer-a11y.patch` on main b1d1059, iPhone 17 Pro simulator, read with the accessibility inspector after pressing 「10問 練習する」.

## While the answer is hidden

```
Button "やめる"
StaticText "残り 10"
Button "もう一度"
StaticText "金曜日は一日いません"
GenericElement (UpdatesFrequently)
Button disabled "言えなかった"
Button disabled "言えた"
```

No element holds the English. Before the fix the same moment had `StaticText "I'll be out all day on Friday."`.

## After the answer appears

```
Button "やめる"
StaticText "残り 10"
Button "もう一度"
StaticText "金曜日は一日いません"
StaticText "I'll be out all day on Friday."
Button "聞く"
Button "言えなかった"
Button "言えた"
```
