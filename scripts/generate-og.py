"""生成 OG 分享图（1200×630 PNG）。

为什么用离线脚本而不是 next/og：中文字形需要完整 CJK 字体，
在 Edge Runtime 里加载 20MB 的中文字体不现实。这里在构建前一次性生成静态 PNG，
放在 public/og/ 由 CDN 直接分发，零运行时开销。

用法（需要 Python + Pillow + 系统中文/符号字体）：
    python scripts/generate-og.py

产物：
    public/og/default.png
    public/og/match.png
    public/og/zodiac/<slug>.png   × 12
"""

from __future__ import annotations

import json
import random
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

WIDTH, HEIGHT = 1200, 630
BG_TOP = (11, 10, 31)
BG_BOTTOM = (26, 22, 58)
STAR = (232, 200, 126)
TEXT = (237, 234, 247)
MUTED = (169, 163, 201)
ACCENT = (110, 139, 255)

ROOT = Path(__file__).resolve().parent.parent
SIGNS_JSON = ROOT / "src" / "data" / "signs.json"
OUT_DIR = ROOT / "public" / "og"

FONT_CANDIDATES = [
    Path(r"C:\Windows\Fonts\msyhbd.ttc"),
    Path(r"C:\Windows\Fonts\msyh.ttc"),
    Path("/System/Library/Fonts/PingFang.ttc"),
    Path("/usr/share/fonts/truetype/noto/NotoSansCJK-Bold.ttc"),
]
SYMBOL_FONTS = [
    Path(r"C:\Windows\Fonts\seguisym.ttf"),
    Path(r"C:\Windows\Fonts\segoeuisl.ttf"),
    Path("/System/Library/Fonts/Apple Symbols.ttf"),
    Path("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"),
]


def find_font(candidates: list[Path]) -> Path | None:
    for path in candidates:
        if path.exists():
            return path
    return None


BOLD_PATH = find_font(FONT_CANDIDATES)
SYMBOL_PATH = find_font(SYMBOL_FONTS)


def font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont:
    if BOLD_PATH is None:
        return ImageFont.load_default()
    if bold and Path(r"C:\Windows\Fonts\msyhbd.ttc").exists():
        return ImageFont.truetype(str(r"C:\Windows\Fonts\msyhbd.ttc"), size)
    return ImageFont.truetype(str(BOLD_PATH), size)


def symbol_font(size: int) -> ImageFont.FreeTypeFont:
    if SYMBOL_PATH is None:
        return font(size)
    return ImageFont.truetype(str(SYMBOL_PATH), size)


def vertical_gradient() -> Image.Image:
    base = Image.new("RGB", (WIDTH, HEIGHT), BG_TOP)
    draw = ImageDraw.Draw(base)
    for y in range(HEIGHT):
        ratio = y / (HEIGHT - 1)
        color = tuple(
            int(BG_TOP[i] + (BG_BOTTOM[i] - BG_TOP[i]) * ratio) for i in range(3)
        )
        draw.line([(0, y), (WIDTH, y)], fill=color)
    return base


def add_glow(image: Image.Image, center: tuple[int, int], radius: int, color: tuple[int, int, int], alpha: int) -> None:
    glow = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    glow_draw = ImageDraw.Draw(glow)
    glow_draw.ellipse(
        [
            center[0] - radius,
            center[1] - radius,
            center[0] + radius,
            center[1] + radius,
        ],
        fill=(*color, alpha),
    )
    glow = glow.filter(ImageFilter.GaussianBlur(radius // 2))
    image.alpha_composite(glow)


def add_stars(image: Image.Image, seed: int = 7) -> None:
    rng = random.Random(seed)
    stars = Image.new("RGBA", (WIDTH, HEIGHT), (0, 0, 0, 0))
    draw = ImageDraw.Draw(stars)
    for _ in range(190):
        x = rng.uniform(0, WIDTH)
        y = rng.uniform(0, HEIGHT)
        r = rng.choice([0.8, 1.0, 1.4, 1.8])
        alpha = rng.randint(40, 210)
        tone = STAR if rng.random() < 0.22 else (255, 255, 255)
        draw.ellipse([x - r, y - r, x + r, y + r], fill=(*tone, alpha))
    image.alpha_composite(stars)


def new_canvas(seed: int) -> Image.Image:
    base = vertical_gradient().convert("RGBA")
    add_glow(base, (120, 40), 520, ACCENT, 46)
    add_glow(base, (1080, 560), 460, STAR, 26)
    add_stars(base, seed)
    return base


def draw_footer(draw: ImageDraw.ImageDraw) -> None:
    draw.text((72, HEIGHT - 96), "星海邮局", font=font(26, bold=True), fill=TEXT)
    draw.text(
        (72, HEIGHT - 60),
        "内容仅供娱乐参考，不构成任何决策依据",
        font=font(22),
        fill=MUTED,
    )
    draw.line([(WIDTH - 232, HEIGHT - 62), (WIDTH - 72, HEIGHT - 62)], fill=STAR, width=2)


def text_width(draw: ImageDraw.ImageDraw, text: str, f: ImageFont.FreeTypeFont) -> int:
    left, _, right, _ = draw.textbbox((0, 0), text, font=f)
    return right - left


def make_sign_card(sign: dict, seed: int) -> Image.Image:
    canvas = new_canvas(seed)
    draw = ImageDraw.Draw(canvas)

    cx, cy, ring = 236, 268, 108
    draw.ellipse(
        [cx - ring, cy - ring, cx + ring, cy + ring],
        outline=(*STAR, 170),
        width=3,
    )
    draw.ellipse(
        [cx - ring + 22, cy - ring + 22, cx + ring - 22, cy + ring - 22],
        outline=(*STAR, 70),
        width=2,
    )
    glyph = sign["symbol"]
    glyph_font = symbol_font(112)
    draw.text((cx, cy), glyph, font=glyph_font, fill=STAR, anchor="mm")

    left = 424
    draw.text((left, 138), sign["nameZh"], font=font(84, bold=True), fill=TEXT)
    draw.text((left + 4, 258), sign["nameEn"].upper(), font=font(26), fill=MUTED)

    start, end = sign["dateRange"]["startMonth"], sign["dateRange"]["startDay"]
    end_month, end_day = sign["dateRange"]["endMonth"], sign["dateRange"]["endDay"]
    draw.text(
        (left, 316),
        f"{start} 月 {end} 日 – {end_month} 月 {end_day} 日",
        font=font(32),
        fill=STAR,
    )

    keywords = " · ".join(sign["keywords"])
    draw.text((left, 376), keywords, font=font(30), fill=MUTED)

    draw.rounded_rectangle(
        [left, 436, left + 224, 488], radius=26, outline=(*STAR, 120), width=2
    )
    draw.text((left + 24, 462), "性格 · 爱情 · 事业", font=font(24), fill=TEXT, anchor="lm")

    draw_footer(draw)
    return canvas


def make_simple(title: str, subtitle: str, chips: list[str], seed: int) -> Image.Image:
    canvas = new_canvas(seed)
    draw = ImageDraw.Draw(canvas)

    draw.text((WIDTH / 2, 196), title, font=font(96, bold=True), fill=TEXT, anchor="mm")
    draw.text((WIDTH / 2, 300), subtitle, font=font(34), fill=STAR, anchor="mm")

    x = 200
    for chip in chips:
        width = text_width(draw, chip, font(24)) + 48
        draw.rounded_rectangle(
            [x, 366, x + width, 416], radius=25, outline=(*STAR, 110), width=2
        )
        draw.text((x + width / 2, 391), chip, font=font(24), fill=TEXT, anchor="mm")
        x += width + 20

    draw_footer(draw)
    return canvas


def main() -> None:
    if BOLD_PATH is None:
        raise SystemExit("未找到中文字体，请安装 Noto Sans CJK 或苹方后重试")

    (OUT_DIR / "zodiac").mkdir(parents=True, exist_ok=True)
    signs = json.loads(SIGNS_JSON.read_text(encoding="utf-8"))

    default_img = make_simple(
        "星海邮局",
        "30 秒看懂今天的自己",
        ["12 星座", "每日运势", "星座配对", "生日查星座"],
        seed=11,
    )
    default_img.convert("RGB").save(OUT_DIR / "default.png", optimize=True)

    match_img = make_simple(
        "星座配对",
        "78 组组合 · 情侣 / 朋友 / 同事 三种视角",
        ["匹配分数", "相处优势", "潜在摩擦"],
        seed=23,
    )
    match_img.convert("RGB").save(OUT_DIR / "match.png", optimize=True)

    for index, sign in enumerate(signs):
        card = make_sign_card(sign, seed=31 + index)
        card.convert("RGB").save(
            OUT_DIR / "zodiac" / f"{sign['slug']}.png", optimize=True
        )

    print(f"生成完成：default.png, match.png, zodiac/*.png（{len(signs)} 张）")


if __name__ == "__main__":
    main()
