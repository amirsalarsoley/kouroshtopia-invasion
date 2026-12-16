"""Separate the painted smoke from the skyline and build reusable cloud textures."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageOps
from scipy.ndimage import gaussian_filter
from scipy.sparse import coo_matrix
from scipy.sparse.linalg import spsolve

HERE = Path(__file__).resolve().parent
ART = HERE.parents[1] / "Game" / "art"
RNG = np.random.default_rng(461)


def noise(size):
    # Octaves of turbulent detail shared by the drifting mist and ash.
    value = np.zeros(size)
    for i in range(6):
        n = 4 << i
        octave = Image.fromarray(RNG.standard_normal((n, n)).astype("f"))
        value += np.asarray(octave.resize(size, Image.Resampling.BICUBIC)) * .68 ** i
    return value


def clouds():
    size = 192
    y, x = np.mgrid[-1:1:complex(size), -1:1:complex(size)]
    atlas = Image.new("RGBA", (size * 4, size * 2))
    for i in range(4):
        n = noise((size, size))
        radius = (x + .086 * noise(n.shape)) ** 2 + (y + .09 * noise(n.shape)) ** 2
        fade = np.clip((.94 - x*x - y*y) * 2.8, 0, 1)
        alpha = np.clip(.84 + .27*n - 1.32*radius, 0, 1) * fade
        shade = np.clip(.42 + .17*n - .55*y, 0, 1)
        for row, (dark, light) in enumerate([((20,19,36), (80,83,110)),
                                             ((109,120,156), (222,216,237))]):
            rgb = np.array(dark) + (np.subtract(light, dark) * shade[..., None])
            pixels = np.dstack((rgb, gaussian_filter(alpha, .95) * 255))
            atlas.paste(Image.fromarray(pixels.astype("uint8")), (i*size, row*size))
    atlas.save(ART / "vapor.webp", quality=92, method=6)


def sky(city):
    # Interpolate through the old painted-in trails, preserving the slanted
    # concert lighting, the chimney lips and the silhouette of the tower.
    mask = Image.new("L", city.size)
    draw = ImageDraw.Draw(mask)
    for contour in [
        [354,159, 351,130, 385,110, 427,91, 463,102, 472,118,
         468,146, 435,151, 385,162, 356,161],
        [524,197, 515,166, 547,130, 569,99, 653,67, 719,60, 708,129,
         632,161, 590,184, 548,191, 538,197],
        [578,263, 572,235, 595,206, 652,170, 673,170,
         667,207, 622,228, 594,264],
    ]:
        draw.polygon(contour, 255)
    rgb = np.array(city)
    y, x = np.where(np.asarray(mask))
    n = len(y)
    index = np.full(mask.size[::-1], -1)
    index[y, x] = np.arange(n)
    rows, cols, values = [np.arange(n)], [np.arange(n)], [np.full(n, 4.)]
    rhs = np.zeros((n, 3))
    for dx, dy in [(0, -1), (0, 1), (-1, 0), (1, 0)]:
        neighbor = index[y + dy, x + dx]
        known = neighbor < 0
        rhs[known] += rgb[y[known] + dy, x[known] + dx]
        rows.append(np.where(~known)[0])
        cols.append(neighbor[~known])
        values.append(-np.ones((~known).sum()))
    laplace = coo_matrix((np.concatenate(values), (np.concatenate(rows), np.concatenate(cols))))
    rgb[y, x] = np.clip(spsolve(laplace.tocsc(), rhs) + 1.6 * noise((756, 756))[y, x, None], 0, 255)
    clean = Image.fromarray(rgb)
    # Restore the obscured lunar crescent from the other side of the disk.
    moon = ImageOps.mirror(city.crop((491, 91, 552, 151)))
    matte = Image.new("L", moon.size)
    ImageDraw.Draw(matte).polygon([5,14, 47,10, 60,27, 60,44, 32,55, 5,48], 255)
    clean.paste(moon, (440, 91), matte.filter(ImageFilter.GaussianBlur(4)))
    return clean


def unlight(city, wings):
    """Remove fixed stage lamps, cones and their color casts before relighting."""
    y, x = np.mgrid[:756, :1344]
    for image in (city, wings):
        pixels = np.array(image)
        rgb = pixels[:, :, :3].astype(float)
        # Keep the stone texture under the warm shaft on the left and the
        # reflected red light on the cathedral, in both parallax layers.
        warm = np.clip((rgb[:, :, 0] - rgb[:, :, 2] + 17) / 76, 0, 1)
        warm *= np.clip((302-y)/108, 0, 1) * np.clip((350-x)/105, 0, 1) * np.clip((x-90)/30, 0, 1)
        rgb -= warm[:, :, None] * [124, 98, 37]
        rose = np.clip((rgb[:, :, 0] - rgb[:, :, 1] + 6) / 66, 0, 1)
        rose *= np.clip((303-y)/120, 0, 1) * (x > 954) * np.clip((1105-x)/50, 0, 1)
        rgb -= rose[:, :, None] * [85, 31, 24]
        pixels[:, :, :3] = np.clip(rgb, 0, 255)
        image.paste(Image.fromarray(pixels))

    # Continue open sky behind the hanging lights. Protect roof and chimney
    # silhouettes, including the two narrow chimney caps.
    mask = Image.new("L", city.size)
    pen = ImageDraw.Draw(mask)
    pen.polygon([275,0, 550,0, 473,88, 464,150, 441,190, 423,239, 404,219,
                 381,221, 378,170, 380,162, 370,159, 361,162, 363,171, 360,222,
                 346,223, 345,200, 347,194, 344,187, 331,187, 329,194, 332,201,
                 331,222, 306,222, 275,150], 255)
    clouds = city.crop((548, 0, 667, 238)).resize((268, 245))
    clean = city.copy()
    clean.paste(clouds, (275, 0))
    # Feather sky into the lunar halo but keep a crisp edge at the masonry.
    blend = mask.filter(ImageFilter.GaussianBlur(6))
    weight = np.clip((x-412)/42, 0, 1) * np.clip((200-y)/60, 0, 1)
    alpha = np.asarray(mask)*(1-weight) + np.asarray(blend)*weight
    city.paste(clean, mask=Image.fromarray(alpha.astype("uint8")))
    # Remove the light on the right without painting over the slate spire.
    bare = ImageOps.mirror(city.crop((867, 0, 914, 120)))
    mask = Image.new("L", bare.size)
    ImageDraw.Draw(mask).polygon([0,0, 46,0, 46,110, 31,104, 20,45, 0,45], 255)
    city.paste(bare, (919, 0), mask)
    # This plate is revealed only where the three spires and arches shear
    # away. The lower half includes a much more distant, hazy line of roofs.
    plate = city.crop((825, 0, 967, 338))
    far = city.crop((593, 0, 656, 338)).resize(plate.size)
    mix = np.clip((np.arange(338)-196)/106, 0, 1)[:, None, None]
    # Interpolate the original cloud color *around* the masonry, so a blue
    # triangle doesn't remain where the tip of a spire used to be.
    source = np.array(plate, dtype=float)
    roofs = Image.new("L", plate.size)
    pen = ImageDraw.Draw(roofs)
    for u, tip, h, r in [(28, 120, 210, 15), (65, 87, 183, 17), (112, 37, 148, 20)]:
        pen.polygon([u-4, tip, u+4, tip, u+r, h, u+r, 338, u-r, 338, u-r, h], 255)
    pen.polygon([0, 231, 41, 219, 141, 138, 141, 338, 0, 338], 255)
    pen.rectangle((128, 88, 141, 146), 255)
    index = np.arange(plate.width)
    for v, row in enumerate(np.array(roofs)):
        known = index[row == 0]
        if len(known):
            for k in range(3):
                source[v, :, k] = np.interp(index, known, source[v, known, k])
        else:
            source[v] = source[v-1]
    rgb = gaussian_filter(source, (2, 1, 0))*(1-mix) + np.asarray(far)*mix
    Image.fromarray(rgb.astype("uint8")).save(ART / "horizon.webp", lossless=True)


def vortex():
    """Paint turbulent, trailing filaments in polar space for the portal."""
    y, x = np.mgrid[-1:1:512j, -1:1:512j]
    r = np.hypot(x, y)
    field = noise(r.shape)
    angle = np.arctan2(y, x) + 6.8*r + .15*field
    wave = np.sin(angle*4 + 1.3*np.cos(3*angle-5*r))
    stream = np.clip(.5 + .39*wave + .13*field, 0, 1)
    wisps = np.clip(.42 + .55*np.sin(7*angle-6*r) + .14*field, 0, 1)**5
    core = np.exp(-r*r*26)
    shade = np.clip(.12 + .46*stream + .25*wisps + .75*core + .11*field, 0, 1)
    stops = [[39, 12, 74], [84, 30, 145], [149, 57, 216],
             [199, 108, 255], [247, 187, 255], [255, 251, 255]]
    rgb = np.stack([np.interp(shade, np.linspace(0, 1, len(stops)), channel)
                    for channel in zip(*stops)], axis=-1)
    Image.fromarray(rgb.astype("uint8")).save(ART / "vortex.webp", quality=95, method=6)


def bridge_houses(city):
    """Complete both ends of the stone bridges behind the moving crowds."""
    scale = 4
    layer = Image.new("RGBA", (city.width * scale, city.height * scale))
    pen = ImageDraw.Draw(layer)

    def path(points, color, width=0):
        coords = [(round(x * scale), round(y * scale)) for x, y in points]
        if width:
            pen.line(coords, color, round(width * scale), joint="curve")
        else:
            pen.polygon(coords, color)

    # The distant houses used to stop at a rectangular patch of sky, and
    # the last window on the right was cut in half. Continue the walls and
    # give the bridge an entrance through a small matching Gothic gatehouse.
    city.paste(city.crop((714, 374, 813, 379)).resize((99, 20)), (714, 374))
    for x, top in [(726, 376), (741, 376), (762, 374), (777, 376), (785, 376), (806, 375)]:
        path([(x-3, 394), (x-3, top+4), (x, top), (x+3, top+4), (x+3, 394)], "#3a354c")
        if x in (726, 777, 806):
            path([(x-1.7, 390), (x-1.7, top+4), (x, top+2), (x+1.7, top+4),
                  (x+1.7, 390)], "#aa8070")
            path([(x, top+2), (x, 390)], "#514456", .65)
            path([(x-2, top+7), (x+2, top+7)], "#514456", .65)
    for x in (715, 749, 768, 793):
        path([(x, 369), (x, 394)], "#3b354e", 1)
    path([(813, 447), (813, 369), (827, 350), (841, 370), (841, 447)], "#554b59")
    path([(832, 359), (841, 369), (841, 447), (832, 447)], "#3d394c")
    for i in range(12):
        y = 374 + 6*i
        path([(813, y), (840, y)], "#40394d", .45)
        path([(819 + i%2*6, y), (819 + i%2*6, y+6)], "#40394d", .45)
    path([(810, 371), (826, 344), (841, 367), (841, 372), (826, 353), (813, 373)], "#292739")
    path([(810, 370), (826, 345), (841, 366)], "#787084", 1)
    path([(826, 348), (826, 339)], "#292739", 1.2)
    path([(814, 369), (814, 447)], "#292639", 1.2)
    path([(815, 396), (815, 384), (821, 377), (828, 384), (828, 396)], "#242239")
    path([(815, 395), (815, 384), (821, 377), (828, 384), (828, 396)], "#87726d", 1)
    for x, y in [(825, 361), (820, 411), (830, 411)]:
        path([(x-2.5, y+10), (x-2.5, y+3), (x, y), (x+2.5, y+3), (x+2.5, y+10)], "#b99b7a")
        path([(x, y), (x, y+10)], "#443447", .8)
        path([(x-3, y+5), (x+3, y+5)], "#443447", .8)
    for y in (374, 397, 404):
        path([(812, y), (840, y)], "#2d293e", 2)
        path([(812, y-1), (831, y-1)], "#877671", .8)
    # A dormered slate roof replaces the blank cutout above the near lane.
    path([(423, 350), (425, 311), (499, 311), (535, 350)], "#303141")
    for i in range(6):
        y = 315 + i * 6
        end = 501 + i * 5.5
        path([(424, y), (end, y)], "#212433", 1)
        path([(424, y-1), (end, y-1)], "#494656", .65)
        for x in range(428 + i%2*6, int(end)-4, 12):
            path([(x-4, y-6), (x, y)], "#232536", .55)
    path([(424, 312), (500, 312), (535, 350), (424, 350)], "#1b1c30", 2)
    path([(424, 310), (500, 310), (535, 348)], "#646072", .9)
    for x in (451, 485):
        path([(x-7, 340), (x-7, 328), (x, 321), (x+8, 329), (x+8, 340)], "#252334")
        path([(x-4, 338), (x-4, 330), (x, 326), (x+4, 330), (x+4, 338)], "#957161")
        path([(x, 325), (x, 338)], "#332731", 1)
        path([(x-5, 332), (x+5, 332)], "#332731", 1)
        path([(x-9, 330), (x, 320), (x+10, 330)], "#716072", 1)
    # Tie the wall framing to the arched doorway at the bridge landing.
    for x in (359, 376, 399, 423):
        path([(x, 300), (x, 381)], "#342932", 2.3)
        path([(x+1.3, 301), (x+1.3, 377)], "#846357", .7)
    for y in (303, 353, 374):
        path([(358, y), (425, y)], "#382a31", 2.7)
        path([(358, y-1.5), (425, y-1.5)], "#916d58", .8)
    for x in (359, 378, 401):
        path([(x, 372), (x+17, 354)], "#43343a", 2)
    layer = layer.resize(city.size, Image.Resampling.LANCZOS)
    city.paste(layer, mask=layer)


def arches(city, wings):
    """Replace the rectangular road patches with one continuous stone span."""
    # This cubic is also the clipping path for the animated reflections.
    t = np.linspace(0, 1, 481)[:, None]
    curve = ((1-t)**3 * [466, 551] + 3*(1-t)**2*t * [555, 469] +
             3*(1-t)*t**2 * [832, 469] + t**3 * [937, 551])
    origin = (362, 474)
    size = (644, 82)
    layer = Image.new("RGBA", (size[0]*4, size[1]*4))
    draw = ImageDraw.Draw(layer)

    def points(pts):
        return [tuple(p) for p in np.rint((np.array(pts)-origin)*4).astype(int).tolist()]

    for y in range(474, 556):
        depth = (y-474) / 82
        shade = int(48 + 13 * np.sin(depth*4) + depth*33)
        draw.line(points([(362,y+.5), (1006,y+.5)]), (shade+6,shade,shade+16), 5)
    for row in range(7):
        y = 475 + row * 12
        draw.line(points([(362,y), (1006,y)]), "#2b2534", 3)
        draw.line(points([(362,y+1), (1006,y+1)]), "#574e5d", 2)
        for x in range(364 + row%2*13, 1006, 26):
            draw.line(points([(x,y), (x,y+12)]), "#312936", 3)
    for x, y, r in [(399, 521, 24), (452, 537, 18), (948, 537, 18), (991, 521, 21)]:
        a = np.linspace(np.pi, 2*np.pi, 65)
        edge = points(np.column_stack((x+r*np.cos(a), y-r*.8 + r*1.2*np.sin(a))))
        draw.polygon(edge + points([(x+r,555), (x-r,555)]), "#282331")
        for n, color in [(22, "#241e29"), (15, "#6b5a5b"), (8, "#463741")]:
            draw.line(edge, color, n)
    draw.polygon(points(curve) + points([(937,560), (466,560)]), (0,0,0,0))
    for offset, width, color in [(-5, 10, "#201e30"), (-5, 8, "#574c59"),
                                  (-8, 1.2, "#a1897b"), (-3, 1, "#8f7981")]:
        draw.line(points(curve + [0, offset]), color, round(width*4))
    for x,y in curve[12:-10:17]:
        draw.line(points([(x,y-1), (x+(x-700)*.02,y-8)]), "#2b2534", 3)
    for x in (462, 932):
        draw.polygon(points([(x-8,474),(x+8,474),(x+6,543),(x-6,543)]), "#413945",
                     outline="#251e2b", width=5)
        draw.line(points([(x-5,475),(x-4,544)]), "#726269", 4)
    draw.polygon(points([(687,477),(709,477),(705,494),(691,494)]),
                 "#796561", outline="#2b2432", width=5)
    draw.line(points([(690,479),(706,479)]), "#c09a7a", 4)
    layer = layer.resize(size, Image.Resampling.LANCZOS)
    city.paste(layer, origin, layer)
    # The canal seen under the iron deck was a small rectangular insert.
    # Feather the reflection into the piers and keep the girders above it.
    water = wings.crop((519,681,832,756)).resize((404, 83))
    mask = Image.new("L", water.size)
    ImageDraw.Draw(mask).rectangle((19, 7, 385, 94), 255)
    mask = mask.filter(ImageFilter.GaussianBlur(8))
    wings.paste(water, (470, 673), mask)


def facades(city, wings):
    # Rebuild the gap exposed when the guitarist lifts his arm. The old
    # flat concept had a blurred silhouette across the end of the bridge.
    # Extend brick courses down from the undamaged arches, shading them
    # into the lamplight above and the street fog below.
    wall = city.crop((2, 174, 159, 535))
    masonry = np.array(wall, dtype="f")
    for y in range(252, 361):
        depth = (y - 252) / 109
        row = 169 + (y - 252) % 16
        stone = masonry[row, 85:] * .86 + np.array([63, 46, 24]) * (1 - depth) ** 2
        mist = (masonry[y, 40] + [8, 7, 7]) * .95
        weight = min(1, (y - 252) / 10)
        masonry[y, 85:] = (masonry[y, 85:] * (1 - weight) +
                           (stone * (1 - depth) + mist * depth) * weight)
    wall = Image.fromarray(masonry.astype("uint8"))
    facade = ImageOps.mirror(wall).resize((201, 312))
    facade = Image.blend(facade, Image.new("RGB", facade.size, "#43435a"), .35)
    # Cap the tower with a slate cornice and a recessed row of dormers.
    house = city.crop((535, 339, 608, 415)).resize((91, 120))
    city.paste(house, (335, 257))
    roof = ImageDraw.Draw(city)
    roof.polygon([(323, 270), (353, 240), (398, 228), (427, 270)], "#49353d")
    for i in range(6):
        roof.line([(328+i*5, 268-i*5), (421-i*3, 268-i*5)], "#61444b")
    roof.line([(330, 260), (401, 226), (431, 273)], "#291f2b", 3)
    roof.line([(339, 271), (424, 271)], "#33232c", 4)
    roof.line([(349, 377), (425, 377)], "#382632", 4)
    bridge_houses(city)
    arches(city, wings)
    mask = Image.new("L", facade.size)
    ImageDraw.Draw(mask).polygon([0,20, 135,0, 200,28, 200,312, 0,312], 255)
    city.paste(facade, (157, 224), mask.filter(ImageFilter.GaussianBlur(1)))
    for offset, color, width in [(6, "#2c2027", 5), (2, "#544348", 4), (0, "#9f7964", 1)]:
        roof.line([(154, 244+offset), (293, 221+offset), (362, 251+offset)], color, width)
    alpha = wings.getchannel("A")
    draw = ImageDraw.Draw(alpha)
    draw.polygon([158,223, 248,223, 248,376, 370,385, 370,530, 158,530], 0)
    # Keep the staircase on the same plane as the bridge. Only the cathedral
    # pier belongs in front of it, otherwise the last steps shear in parallax.
    draw.polygon([966,410, 1006,397, 1006,526, 1001,526, 1001,544, 966,544], 0)
    wings.putalpha(alpha)
    # Join the raised platform to the parapet, including the corner stone.
    wings.paste(wings.crop((414, 541, 446, 569)), (374, 541))
    wings.paste(wings.crop((510, 541, 554, 569)), (456, 541))
    wings.paste(wings.crop((510, 541, 554, 569)), (907, 541))
    wings.paste(wings.crop((462, 541, 508, 569)), (951, 541))
    wings.paste(wall.crop((85, 250, 156, 360)), (87, 424))
    # The old singer was baked into the organ. Continue the stone pier
    # and the brass pipes behind her moving arms, down to the balcony.
    pier = wings.crop((1053, 126, 1102, 138)).resize((49, 126))
    wings.paste(pier, (1053, 137))
    pipes = ImageOps.mirror(wings.crop((1176, 115, 1250, 190))).resize((76, 89))
    pipes.paste(wings.crop((1100, 126, 1176, 127)).resize((76, 31)), (0, 0))
    wings.paste(pipes, (1100, 127))
    draw = ImageDraw.Draw(wings)
    draw.polygon([1098,204, 1176,204, 1176,210, 1213,211, 1213,241, 1098,258], "#27191e")
    for offset, color, width in [(0, "#744436", 6), (1, "#bb8b65", 1), (9, "#51322c", 4)]:
        draw.line([1098, 223+offset, 1213, 203+offset], color, width)
    for x in range(1102, 1212, 4):
        y = round(247 - (x - 1102) * .168)
        draw.line([x, y, x+2, y-6], "#cebaa0", 3)
    draw.line([1097, 255, 1214, 235], "#6c4736", 4)
    # Continue the carpet beneath the moving boots.
    for left, top, right, bottom, shift in [(114,536,181,594,73), (286,535,344,579,-73)]:
        tile = wings.crop((left+shift, top, right+shift, bottom))
        mask = Image.new("L", tile.size)
        ImageDraw.Draw(mask).rectangle((4, 3, tile.width-4, tile.height-3), 255)
        wings.paste(tile, (left, top), mask.filter(ImageFilter.GaussianBlur(3)))


if __name__ == "__main__":
    city = sky(Image.open(HERE / "city-original.webp").convert("RGB"))
    wings = Image.open(HERE / "wings-original.webp").convert("RGBA")
    facades(city, wings)
    unlight(city, wings)
    city.save(ART / "stage.webp", lossless=True, method=5)
    wings.save(ART / "wings.webp", lossless=True, method=5)
    clouds()
    vortex()
