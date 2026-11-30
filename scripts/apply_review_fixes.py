import json
from pathlib import Path

content_dir = Path(r"D:\Semiconductor-Study\content")


def patch_file(fname: str, replacements: list[tuple[str, str]]):
    p = content_dir / fname
    txt = p.read_text(encoding="utf-8")
    count = 0
    for old, new in replacements:
        if old in txt:
            txt = txt.replace(old, new)
            count += 1
        else:
            print(f"[NOTE] not found in {fname}: {old[:45]}")
    json.loads(txt)  # verify valid JSON
    p.write_text(txt, encoding="utf-8")
    print(f"Patched {fname}: {count}/{len(replacements)} replacements applied.")


patch_file("ch01.json", [
    ("彻底消除底部漏电", "进一步增强栅极控制、显著抑制短沟道漏电"),
])

patch_file("ch02.json", [
    (
        "注入损伤产生的过饱和硅间隙原子在中低温下会诱发瞬态增强扩散（TED），导致浅结轮廓严重模糊；而晶格修复和激活对温度更敏感，因此极高温、毫秒级短时间退火反而能在修复晶格的同时把杂质扩散压到最低。",
        "注入损伤产生的过量点缺陷在退火演化过程中会诱发瞬态增强扩散（TED）；毫秒级极高温短热历程能显著减少累计扩散量，同时仍需验收晶格修复、电活化与结深。",
    ),
    (
        "28 nm 已经是平面晶体管的绝唱了。当栅极短到 22 nm 以下",
        "传统体硅平面晶体管在 28 nm 一代已逼近微缩极限（注：工艺节点名称已不再等同于物理栅长）。进入 22 nm 一代后",
    ),
    (
        "单沟道导致 $I_{ON}$ 只有 FinFET 的约一半",
        "在教材对比的相同占地与偏置示例下，单面沟道的开启电流明显低于多面栅控的 FinFET",
    ),
    (
        "其开启驱动电流只有双侧/三面导电的 FinFET",
        "在同等横向占地与对比条件下，其开启驱动电流低于多面栅控的 FinFET",
    ),
])

patch_file("ch04.json", [
    ("比手术室干净一万倍", "按国际 ISO 洁净度分级严控微粒"),
    ("比手术室干净上万倍", "在相同粒径与采样体积标准下比普通手术室洁净度高出多个数量级"),
])

patch_file("ch05.json", [
    (
        "相邻光波在边界处相消干涉，强行劈出清晰的暗纹",
        "在两束相邻光波振幅接近、相位相反的理想重叠条件下，边界处相消干涉可形成极低光强的清晰暗纹",
    ),
    (
        "天然实现节距减半且完全自对准，避免了 LELE 两次掩模对准偏差导致的节距不均；但它适合规整条纹，仍需切线掩模修剪。",
        "天然实现节距减半，消除了 LELE 中两次独立曝光之间的套刻误差；但芯轴尺寸与间距、侧墙膜厚、刻蚀偏差及后续切割掩模仍会影响最终成品精度。",
    ),
])

patch_file("ch06.json", [
    (
        "看一眼平板电容公式就豁然开朗：$C = \\\\kappa \\\\varepsilon_0 / t$。",
        "看一眼平板单位面积电容公式就豁然开朗：$C = \\\\kappa \\\\varepsilon_0 / t$（$C$ 为单位面积电容）。",
    ),
    ("量子隧穿漏电瞬间消失", "量子隧穿漏电可被压低数个数量级"),
    ('"term": "高 k 金属栅"', '"term": "高k金属栅（HKMG）"'),
    ("高 k 金属栅（HKMG）", "高k金属栅（HKMG）"),
])

# Rebuild glossary.json merging ALL 11 chapters
terms_map = {}
for p in sorted(content_dir.glob("ch*.json")):
    data = json.loads(p.read_text(encoding="utf-8"))
    for t in data.get("keyTerms", []):
        term = t.get("term", "").strip()
        en = t.get("en", "").strip()
        brief = t.get("brief", "").strip()
        if not term:
            continue
        if term == "偏析":
            term = "偏析 / 分凝"
        norm_key = term.replace(" ", "").lower()
        if norm_key not in terms_map:
            terms_map[norm_key] = {
                "term": term,
                "en": en,
                "brief": brief,
                "chapter": data["id"],
                "chapterNumber": data["number"],
                "chapterTitle": data["title"],
            }

glossary = sorted(terms_map.values(), key=lambda x: (x["chapterNumber"], x["term"]))
(content_dir / "glossary.json").write_text(
    json.dumps(glossary, ensure_ascii=False, indent=2), encoding="utf-8"
)
print(f"Rebuilt glossary.json with {len(glossary)} unique terms across all 11 chapters.")
