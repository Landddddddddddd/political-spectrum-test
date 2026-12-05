# -*- coding: utf-8 -*-
p = "C:/Users/xiaol/WorkBuddy/2026-08-02-19-46-55/tmp_translate/gen_de.py"
s = open(p, encoding="utf-8").read()
left = chr(0x201e)
right = chr(0x201c)
out = []
in_de_quote = False
fixed = 0
for ch in s:
    if ch == left:
        out.append(ch)
        in_de_quote = True
    elif ch == '"' and in_de_quote:
        out.append(right)
        in_de_quote = False
        fixed += 1
    else:
        out.append(ch)
open(p, "w", encoding="utf-8", newline="\n").write("".join(out))
print("fixed right quotes:", fixed, "unclosed:", in_de_quote)
