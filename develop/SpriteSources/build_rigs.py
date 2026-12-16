"""Rebuild the game's HD WebP rigs from the original cutouts.

Coordinates are in source pixels. Trace at 4x resolution so diagonal ink lines
stay smooth. Paint the surfaces behind joints before adding the visible ink:
adjacent cells must overlap even at the extremes of a pose.
"""
import argparse
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageFilter

from enhance import Ink

SOURCE = Path(__file__).resolve().parent
ART = SOURCE.parents[1] / "Game" / "art"
SCALE = 4


class Cutout:
    def __init__(self, name, enhance):
        original = Image.open(SOURCE / f"{name}.png")
        self.size = original.size
        self.large = tuple(n * SCALE for n in self.size)
        # The source PNGs retain the illustration behind the original alpha.
        # Trace from RGB for details (e.g. the microphone arm) outside that mask.
        self.ink = enhance(original)
        self.alpha = original.getchannel("A").resize(self.large, Image.Resampling.BICUBIC)

    def blank(self):
        return Image.new("RGBA", self.large)

    def trace(self, points, *, original=False):
        mask = Image.new("L", self.large)
        polygon(mask, points, 255)
        if original:
            mask = ImageChops.multiply(mask, self.alpha)
        layer = self.ink.copy()
        layer.putalpha(mask)
        return layer

    def save(self, name, *layers):
        # Kourosh's five-cell atlas stays below 4096 texture pixels.
        # The smaller performers need extra pixels for the close army view.
        density = 2 if name == "frontman" else 4
        w, h = (n * density for n in self.size)
        atlas = Image.new("RGBA", (len(layers) * w, h))
        for i, layer in enumerate(layers):
            # Direct copy preserves edge alpha. Passing the layer as a second
            # mask here would multiply its alpha twice and introduce pinholes.
            if density == SCALE:
                layer.putalpha(layer.getchannel("A").filter(ImageFilter.GaussianBlur(.55)))
            else:
                layer = layer.resize((w, h), Image.Resampling.LANCZOS)
            atlas.paste(layer, (i * w, 0))
        atlas.save(ART / f"{name}.webp", lossless=True)


def scaled(points):
    return [round(p * SCALE) for p in points]


def polygon(image, points, color):
    ImageDraw.Draw(image).polygon(scaled(points), color)


def stroke(image, points, color, width):
    ImageDraw.Draw(image).line(scaled(points), color, max(1, round(width * SCALE)), joint="curve")


def oval(image, bounds, color):
    ImageDraw.Draw(image).ellipse(scaled(bounds), color)


def frontman(enhance):
    art = Cutout("bard", enhance)
    # Let the articulated plates below the shoulder cap follow the biceps.
    # Their top edge disappears under the fixed brass rim at any lift angle.
    sleeve = art.trace([
        80,110, 85,101, 84,99, 89,91, 86,89, 92,78, 96,71, 101,68,
        111,70, 120,79, 126,89, 120,99, 116,107, 115,118, 111,121,
        105,116, 95,111, 86,109,
    ])
    stroke(sleeve, [81,110, 86,109, 95,111, 105,116, 111,121], "#150f19", 1.4)
    # The ear and jaw rotate around (161, 42). Leave the neck and the
    # upper shoulder caps on the torso, right down to the beard outline.
    head = art.trace([
        150,40, 149,21, 150,14, 155,6, 161,3, 171,1.5, 181,2, 188,5, 197,13,
        200,19, 198,27, 197,39, 194,42, 191,49, 191,55, 189,61, 186,69,
        182,71, 176,70, 168,65, 161,57, 159.5,48, 158,47, 154,46, 151,44,
    ])
    body = art.blank()
    # A continuous shadow, midtone and highlight under the jaw. The rounded
    # nape extends inside the head, rather than ending at a straight cut.
    oval(body, (150,32,172,54), "#20141a")
    polygon(body, [150,42, 172,42, 174,60, 182,74, 177,87, 150,84, 145,56], "#20141a")
    polygon(body, [152,40, 170,41, 172,61, 177,76, 167,84, 154,78, 147,56], "#6c3d32")
    polygon(body, [152,43, 156,46, 162,58, 171,65, 167,78, 170,83, 157,80, 148,55], "#a96c51")
    polygon(body, [153,48, 157,54, 160,64, 163,79, 159,77, 156,61], "#cb8b68")
    polygon(body, [158,46, 170,43, 173,62, 169,68, 162,57], "#4e2925")
    stroke(body, [150,54, 154,61, 157,64], "#8a513e", 1)
    stroke(body, [158,49, 160,56, 166,65, 169,67], "#663627", .9)
    stroke(body, [165,77, 167,72, 171,68], "#6c3b30", 1.2)
    stroke(body, [160,73, 161,78, 165,80], "#df9e77", 1)
    # Reinstate the collar and shoulder cap exposed when he looks upwards.
    polygon(body, [171,61, 177,57, 188,64, 197,73, 186,90, 172,84], "#16131b")
    stroke(body, [173,62, 177,60, 187,67, 193,72], "#b38c54", 2)
    stroke(body, [174,65, 178,63, 185,71, 176,81], "#47404a", 1.4)
    # Continue the dark coat underneath the sleeve as it swings overhead.
    polygon(body, [112,77, 129,78, 128,106, 114,128, 111,117, 112,103, 116,91], "#100e17")
    polygon(body, [115,80, 125,82, 120,99, 113,116, 113,107, 117,94], "#242532")
    stroke(body, [114,105, 119,96, 116,106, 113,111], "#16141e", 1)
    body.alpha_composite(art.trace([
        92,78, 91,69, 97,64, 111,58, 122,55,
        126,50, 132,51, 136,56, 144,48, 147,46, 147,54, 152,62, 158,68,
        155,77, 162,81, 169,82, 173,80, 172,72, 177,72, 184,71, 188,67,
        207,84, 207,98, 210,104, 207,105, 211,123, 216,131, 236,119, 247,118,
        277,102, 280,91, 308,77, 320,98, 302,108, 280,112, 260,126, 259,141,
        249,152, 219,160, 199,162, 187,172, 189,184, 201,187, 199,191,
        191,195, 177,196, 170,199, 166,204, 160,218, 151,229, 140,236, 130,239,
        117,238, 104,232, 95,222, 89,209, 87,196, 87,178, 91,167, 98,161,
        116,168, 130,178, 147,188, 154,184, 156,177, 144,169, 130,167, 120,157,
        114,151, 112,146, 115,134, 111,121, 115,118, 116,107, 120,99, 122,91,
        118,87, 113,80, 106,74, 100,71, 96,71,
    ]))
    # The hand normally hides the bridge and the top edge of the guitar.
    # Restore them so raising the horns reveals a finished instrument.
    polygon(body, [114,138, 118,143, 122,152, 118,164, 108,157], "#171721")
    polygon(body, [93,166, 99,158, 108,152, 123,152, 137,162, 123,170, 98,174], "#161114")
    stroke(body, [94,167, 101,159, 108,155, 114,154, 126,154], "#bb9b70", 1.6)
    # Sample the undisturbed sunburst finish on the opposite side of the strings.
    patch = art.trace([93,169, 100,161, 108,156, 123,156, 135,161, 145,161, 160,171,
                       161,188, 148,195, 134,189, 118,176, 104,177, 93,176])
    for y in range(156 * SCALE, 196 * SCALE):
        for x in range(93 * SCALE, 162 * SCALE):
            if patch.getpixel((x,y))[3]:
                t = min(1, ((x/SCALE-134)**2/45**2 + (y/SCALE-189)**2/37**2)**0.5)
                patch.putpixel((x,y), (round(185-150*t), round(137-110*t), round(83-60*t), 255))
    body.alpha_composite(patch)
    for x, y in [(128,179), (140,171)]:
        stroke(body, [x,y, x+10,y+14], "#170f14", 8)
        stroke(body, [x-1,y, x+9,y+14], "#4a3931", 3)
    for i in range(6):
        stroke(body, [123+i*1.2,186+i*1.8, 166+i*1.2,158+i*1.8], "#c9b48c", .55)

    # A sleeve-coloured cap closes the outer elbow side during upstrokes.
    arm = art.blank()
    oval(arm, (84,104,109,125), "#15131b")
    oval(arm, (85,105,107,123), "#242431")
    arm.alpha_composite(art.trace([
        83,110, 88,108, 102,112, 111,121, 102,131, 108,138, 115,150, 129,162,
        143,163, 153,169, 159,171, 159,178, 160,183, 154,189, 148,192, 140,191,
        131,186, 117,175, 101,165, 90,158, 76,142, 73.5,137, 75,130,
    ]))
    # The belt and trousers continue underneath the entire moving guitar.
    legs = art.blank()
    polygon(legs, [86,187, 116,176, 182,184, 201,200, 175,228, 140,251, 96,243, 82,213], "#14121a")
    legs.alpha_composite(art.trace([
        0,201, 78,184, 86,178, 86,199, 91,219, 103,233, 119,240, 136,240,
        152,233, 163,220, 172,202, 180,197, 195,195, 201,191, 321,225, 321,368, 0,368,
    ], original=True))
    art.save("frontman", body, head, arm, legs, sleeve)


def soloist(enhance):
    art = Cutout("queen", enhance)
    body = art.blank()
    # Back hair fills the opening between the shoulders even on a hard recoil.
    polygon(body, [30,49, 43,40, 58,39, 68,49, 76,59, 79,68, 78,79, 74,88,
                   74,80, 71,88, 67,92, 69,86, 65,79, 38,76, 27,78, 29,62,
                   25,69, 25,60], "#24121e")
    polygon(body, [30,54, 41,48, 37,67, 34,62, 29,71, 33,60, 26,64], "#562332")
    stroke(body, [61,48, 67,56, 73,59, 77,66], "#602736", 1.6)
    stroke(body, [59,48, 63,55, 73,60, 76,68, 75,78, 72,85], "#491e2c", 1.3)
    stroke(body, [29,61, 35,55, 38,49], "#843842", 1)
    oval(body, (60,64,76,78), "#bf8064")
    polygon(body, [43,50, 56,46, 57,60, 53,67, 45,68], "#a96551")
    polygon(body, [46,56, 55,50, 54,60, 46,63], "#e8a986")
    body.alpha_composite(art.trace([
        26,78, 31,69, 35,66, 39,67, 44,63, 48,60, 55,57, 59,61, 66,65,
        69,64, 73,72, 67,84, 60,101, 64,106, 74,115, 81,125, 33,130, 17,135,
        22,124, 22,121, 34,106, 32,96, 28,89,
    ]))
    head = art.trace([
        30,45, 28,38, 29,33, 33,26, 30,14, 39,20, 43,1, 47,18, 57,11,
        55,23, 63,29, 67,34, 71,42, 76,44, 85,45, 91,49, 82,47, 78,48,
        89,52, 93,59, 87,53, 81,52, 87,58, 89,66, 85,60, 82,59, 87,68,
        83,65, 77,59, 69,57, 62,55, 57,50, 52,55, 45,59, 42,58, 35,50,
        33,56, 28,61, 26,67, 25,62, 28,57,
    ])
    arm = art.blank()
    oval(arm, (62,62,78,79), "#512735")
    oval(arm, (62,63,77,78), "#c5866e")
    arm.alpha_composite(art.trace([
        64,65, 68,63, 73,64, 77,68, 79,73, 87,80, 86,83, 90,91, 100,96,
        113,101, 123,103, 130,106, 130,110, 124,109, 120,111, 114,110, 111,112,
        107,108, 93,106, 84,102, 76,93, 70,89, 69,84, 62,77,
    ]))
    mic = art.trace([
        1,64, 4,60, 5,57, 12,53, 15,54, 19,49, 23,49, 26,52, 25,57,
        20,60, 18,60, 14,70, 15,80, 17,87, 21,81, 25,77, 31,78, 31,90,
        22,97, 13,103, 10,102, 6,96, 5,71, 4,68, 1,70,
    ])
    art.save("soloist", body, head, arm, mic)


# Each soldier has a different silhouette. Follow the hem and the inside of
# each boot separately, so a stride never drags a piece of cloak or gauntlet
# across the road. Order: torso, action arm, rear leg, front leg.
SOLDIERS = [
    (
        [0,0, 64,0, 58,17, 52,21, 52,32, 50,42, 45,46, 43,55, 39,62, 34,64,
         28,60, 23,55, 23,44, 18,42, 17,53, 18,69, 0,69],
        [49,22, 52,19, 55,18, 57,21, 63,20, 69,69, 54,69, 51,57, 47,49, 46,43, 49,37],
        [23,51, 34,56, 35,63, 26,80, 25,93, 3,93, 17,70, 19,64],
        [35,57, 42,52, 49,60, 63,93, 39,93, 36,72, 34,65],
    ),
    (
        [0,0, 32,0, 31,25, 29,32, 33,36, 34,43, 33,53, 34,60, 28,63,
         19,62, 11,60, 15,55, 3,45],
        [26,33, 31,30, 35,12, 41,0, 73,0, 73,54, 39,53, 40,24, 34,32, 37,38,
         33,43, 26,42],
        [12,57, 20,56, 24,62, 22,71, 13,86, 17,96, 0,96, 0,76],
        [22,59, 32,56, 41,68, 50,96, 30,96, 29,77, 23,68],
    ),
    (
        [0,0, 73,0, 73,36, 45,36, 43,38, 43,49, 39,54, 33,56, 20,61,
         12,66, 0,72],
        [41,38, 46,39, 50,48, 73,36, 73,44, 55,54, 54,60, 47,60, 45,54, 40,48],
        [14,60, 25,55, 32,55, 29,68, 21,82, 22,88, 0,88, 12,68, 14,65],
        [32,54, 39,52, 45,56, 45,65, 55,83, 39,88, 35,70],
    ),
    (
        [0,0, 44,0, 47,40, 38,45, 36,55, 30,56, 14,55, 6,50, 0,49],
        [3,40, 13,42, 21,49, 35,53, 48,41, 66,24, 69,26, 57,47, 71,49,
         71,72, 48,75, 40,80, 21,80, 13,75, 13,58, 16,55, 3,49],
        [14,60, 23,66, 18,82, 20,90, 3,90, 5,79],
        [40,76, 45,74, 53,90, 34,90, 37,80],
    ),
    (
        [0,0, 50,0, 45,26, 40,36, 39,47, 37,53, 45,65, 43,69, 21,72,
         13,70, 12,65, 0,73],
        [36,33, 59,23, 69,25, 69,69, 50,69, 49,43, 54,37, 43,40, 34,40],
        [13,65, 22,60, 27,67, 20,88, 5,90, 7,73],
        [32,65, 37,58, 45,63, 51,90, 34,90],
    ),
    (
        [16,0, 71,0, 71,67, 62,65, 60,63, 50,67, 45,67, 37,65,
         39,60, 37,54, 35,46, 35,40, 27,37],
        [0,32, 24,49, 30,51, 33,43, 37,43, 38,53, 32,58, 24,63, 16,61, 0,44],
        [36,60, 46,61, 49,66, 42,89, 21,89, 21,67],
        [49,63, 58,60, 63,66, 71,79, 71,89, 56,89, 49,70],
    ),
]


def soldier(i, outlines, enhance):
    art = Cutout(f"march{i}", enhance)
    core, action, left, right = [art.trace(points, original=True) for points in outlines]
    if i == 3:
        # The drums hide the drummer's thighs in the original illustration.
        for leg, x, foot in [(left, 23, 12), (right, 35, 43)]:
            covered = art.blank()
            stroke(covered, [x,50, foot,80], "#21161f", 10)
            stroke(covered, [x,50, foot,80], "#59423b", 6)
            covered.alpha_composite(leg)
            leg.paste(covered)
    art.save(f"rig{i}", core, action, left, right)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path, help="RealESRGAN_x4plus_anime_6B.onnx")
    enhance = Ink(parser.parse_args().model)
    frontman(enhance)
    soloist(enhance)
    for index, outlines in enumerate(SOLDIERS):
        soldier(index, outlines, enhance)
    enhance.hud(SOURCE / "hud", ART)
