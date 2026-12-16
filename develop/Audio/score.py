"""Iron Refrain — 81 bars in E, 90 BPM, with a double-time metal pulse.

One step = one sixteenth. Guitar fret numbers count from low E. A capital
letter is an open power chord, a dot is a choke and '-' sustains a note.
"""

NOTES = dict(zip("EFgGABCD", [0, 1, 2, 3, 5, 7, 8, 10]))

# The main riff alternates a pedal gallop with syncopated power chords.
RIFF = (
    "E--.00G-00A-.0G-",
    "00E-00F-0.00C-B-",
    "E-.000G-0.A-00D-",
    "C--.B-.0F--.0.00",
    "E--.00G-00A-.0G-",
    "00E-00F-0.00C-D-",
    "A-55G-33F-110.00",
    "B--.C-B-A-G-F-.0",
)
VERSE = (
    "0.00E-.00.00G-F-",
    "0.00E-.00.00C-B-",
    "0.00E-.00.00G-A-",
    "C---.8C-D---.aD-",
    "0.00E-0.00G-00F-",
    "0.00E-0.00C-00B-",
    "A--.55A-G--.33G-",
    "F--.11F-B-.7B-7.",
)
CHORUS = (
    "E-----E-0.00G---",
    "C---8.88C---D---",
    "G-----G-3.33G---",
    "D---D---A---B---",
    "E---0.00E---G---",
    "C-----C-8.88D---",
    "A---A---G---F---",
    "B---77B-7.77B-..",
)
BRIDGE = (
    "E---..0.0--...00",
    "F-.00...E-.00...",
    "E---..0.0--...00",
    "C--.B--.F-..0.00",
    "0.0.00F-0.0.00G-",
    "0.0.00A-0.0.00C-",
    "F-110.00G-330.00",
    "A-55B-77C-D-B-..",
)
INTRO = (
    "E-------........", "........G---F---",
    "E-------........", "C---B---F---....",
    "0.00E-..0.00G-F-", "0.00E-..0.00C-B-",
    "0.00E-0.00G-00A-", "C---B---F-0.0...",
)


def rhythm(bar):
    if bar < 8:
        return INTRO[bar]
    if bar == 80:
        return "E---------------"
    if bar == 79:
        return "B---C-B-A-G-F-.."
    if bar in (23, 47, 71):
        return "B-.7C-B-77A-G-F-"
    if 24 <= bar < 32:
        return VERSE[bar % 8]
    if 56 <= bar < 64:
        return BRIDGE[bar % 8]
    if bar // 8 in (2, 4, 6, 9):
        return CHORUS[bar % 8]
    return RIFF[bar % 8]


def chords(bar):
    pattern = rhythm(bar)
    assert len(pattern) == 16, (bar, pattern)
    for step, symbol in enumerate(pattern):
        if symbol in ".-":
            continue
        tail = pattern[step + 1:]
        length = 1 + len(tail) - len(tail.lstrip("-"))
        if symbol in NOTES:
            yield step, NOTES[symbol], length, False
        else:
            yield step, int(symbol, 16), length, True


# A high answering voice. Lasting notes bend or vibrate; the final return
# is harmonised in diatonic thirds. Distances here are relative to E4.
HOOK = (
    [(0, 7, 5), (5, 8, 1), (6, 7, 2), (8, 3, 4), (12, 5, 2), (14, 7, 2)],
    [(0, 8, 6), (6, 7, 2), (8, 3, 4), (12, 2, 4)],
    [(0, 3, 4), (4, 7, 3), (7, 10, 3), (10, 12, 6)],
    [(0, 10, 4), (4, 5, 4), (8, 7, 6)],
    [(0, 12, 5), (5, 10, 1), (6, 8, 2), (8, 7, 4), (12, 5, 2), (14, 3, 2)],
    [(0, 0, 4), (4, 3, 2), (6, 7, 2), (8, 8, 4), (12, 10, 4)],
    [(0, 8, 4), (4, 7, 2), (6, 5, 2), (8, 3, 4), (12, 1, 4)],
    [(0, 2, 4), (4, -1, 4), (8, -5, 6)],
)
SOLO = (
    [(0, 12, 8), (8, 15, 2), (10, 14, 2), (12, 12, 2), (14, 7, 2)],
    [(0, 8, 3), (3, 7, 1), (4, 5, 2), (6, 3, 2), (8, 0, 4), (12, 2, 4)],
    [(0, 3, 2), (2, 7, 2), (4, 10, 2), (6, 12, 2), (8, 15, 8)],
    [(0, 14, 4), (4, 12, 2), (6, 10, 2), (8, 12, 3), (11, 14, 1), (12, 11, 4)],
    [(i, p, 1) for i, p in enumerate([12, 7, 3, 7, 14, 7, 3, 7, 15, 7, 3, 7, 17, 7, 3, 7])],
    [(i, p, 1) for i, p in enumerate([20, 19, 15, 12, 19, 15, 12, 8, 15, 12, 8, 7, 10, 7, 5, 2])],
    [(0, 5, 4), (4, 8, 4), (8, 10, 4), (12, 13, 4)],
    [(0, 14, 6), (6, 11, 2), (8, 7, 4), (12, 11, 2)],
)


def lead(bar):
    if bar // 8 in (2, 4, 9):
        return HOOK[bar % 8]
    if 48 <= bar < 56:
        return SOLO[bar % 8]
    if bar < 4:
        return [[(0, 0, 5), (6, 7, 2), (8, 8, 4), (12, 7, 3)],
                [(0, 3, 4), (4, 2, 3), (8, 0, 4), (12, 1, 4)],
                [(0, 0, 5), (6, 7, 2), (8, 8, 4), (12, 12, 3)],
                [(0, 8, 4), (4, 7, 4), (8, 1, 6)]][bar]
    if bar in (11, 43, 67):
        return [(8, 13, 3), (12, 12, 3)]
    if bar in (15, 47, 71):
        return [(0, 7, 4), (4, 8, 2), (6, 7, 2), (8, 5, 2), (10, 3, 2), (12, 1, 2)]
    if bar == 80:
        return [(0, 0, 13)]
    return []
