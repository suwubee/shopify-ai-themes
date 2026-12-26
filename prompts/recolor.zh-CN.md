# 为一家或多家店换色

## 准备

准备主题名或备份目录、目标色或调色板、要保留的覆盖项和回退点。

## 可直接粘贴

> 把 [目标] 的主要操作改成 [森林绿 #21553b]。保留无关颜色、文案、应用设置和折扣条款。列出调色板差异与对比度检查。每次改动只记一行。

## 预期结果

在主题编辑器中请 Sidekick 调整调色板，或手动设置品牌色。在 Canvas 副本请 Sidekick 修改。本地先预演。

```sh
npm run recolor -- --theme joy --brand "#21553b"
npm run recolor -- --all --palette fennel
npm run recolor -- --set "brand=#21553b" "surface=#fff7eb" shop-a shop-b
```

检查冲突后，仅给选定命令追加 `--write`。修改源码主题后重新构建。

## 验收

逐项查看前后值和各色调。检查已保存调色板、主操作、悬停状态和 DESIGN.md 的原值。低对比度建议由商家决定是否采用。
