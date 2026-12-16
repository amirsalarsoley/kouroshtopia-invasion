"""Hand-inked silhouettes in 4x restoration pixels.

The old alpha includes parts of the floor, shadows and nearby characters.
Trace the RGB instead. Keep each moving part whole on its own, including
the parts of the joints normally hidden behind a belt, cuff or instrument.
"""
import aggdraw
from PIL import Image


def paint(image, path, color=None, width=3, ink="#19121b"):
    draw = aggdraw.Draw(image)
    draw.symbol((0, 0), aggdraw.Symbol(path), aggdraw.Pen(ink, width) if width else None,
                aggdraw.Brush(color) if color else None)
    draw.flush()


def cut(art, path, under=None):
    mask = Image.new("L", art.large)
    paint(mask, path, "white", 0)
    layer = art.ink.copy()
    layer.putalpha(mask)
    paint(layer, path, width=3.2)
    if under is None:
        return layer
    under.alpha_composite(layer)
    return under


def brass(art):
    body = cut(art, """
        M54 74 L48 62 Q42 59 44 49 L34 37 Q29 32 53 15 Q57 16 61 24
        Q78 29 69 38 L89 69 L106 78 Q95 34 134 8 Q181 -3 192 56
        L224 39 Q231 40 235 55 L220 61 L220 83 L196 75 L190 78
        Q187 95 183 102 Q205 121 194 168 L171 213 L174 223
        Q144 279 123 230 L85 217 L99 197 Q83 187 68 151 L52 178
        Q65 188 60 229 Q81 278 38 274 Q6 255 4 182 Q5 173 21 164
        L22 155 L37 133 Q18 129 22 114 Q30 87 54 74 Z
        M190 66 L217 54 L197 68 Z""")
    # Round off the pauldrons on the hidden side of the chest.
    backing = art.blank()
    paint(backing, "M193 86 Q168 119 196 151 Q226 155 221 105 Z", "#6c4429")
    arm = cut(art, """
        M190 86 Q193 72 204 81 Q233 96 237 120 Q242 146 218 150 L229 171
        Q252 189 259 214 Q275 239 249 260 Q225 275 222 240
        L193 197 L186 182 Q199 153 195 122 L185 102 Z""", backing)
    base = art.blank()
    paint(base, "M87 239 C84 192 117 182 127 220 L126 252 Z", "#352b29")
    left = cut(art, """
        M89 220 Q134 222 125 256 L110 281 Q118 297 95 309 L80 337
        Q93 345 89 362 Q49 368 41 339 L54 321 L49 316 L74 270 Z""", base)
    base = art.blank()
    paint(base, "M140 240 C129 185 171 180 179 235 L168 256 Z", "#352b29")
    right = cut(art, """
        M174 222 Q198 247 197 267 Q215 274 205 302 L206 334
        Q221 333 230 350 Q231 362 162 351 L166 323 Q157 304 170 284
        L148 252 Z""", base)
    return body, arm, left, right


def bell(art):
    body = cut(art, """
        M17 84 C15 31 54 5 97 46 Q117 61 114 84
        Q124 112 99 128 L125 133 Q148 144 129 174 Q136 197 129 219
        L138 237 Q110 261 49 236 L57 217 Q45 205 40 185
        Q20 160 28 143 Q32 135 48 128 Q24 123 24 105 Q14 102 17 84 Z""")
    arm = cut(art, """
        M119 135 L137 106 L119 87 L134 51 Q129 36 151 28
        Q151 1 174 5 Q210 7 191 38 L199 50
        Q224 44 242 79 Q258 110 282 132 Q292 147 237 179
        Q235 193 228 198 Q222 198 216 190 Q146 207 156 173
        Q167 141 156 103 L141 136 Q161 159 129 170 Z
        M132 82 L151 53 L159 46 L169 59 L155 89 L152 98 Z""")
    base = art.blank()
    paint(base, "M52 260 C42 209 82 202 93 243 L93 265 Z", "#49373a")
    left = cut(art, """
        M61 239 Q112 245 93 271 L81 309 L48 351 Q43 356 57 377
        Q36 384 18 365 Q8 355 25 331 L45 291 Q32 271 61 239 Z""", base)
    base = art.blank()
    paint(base, "M91 268 C79 211 125 207 135 251 L123 271 Z", "#49373a")
    right = cut(art, """
        M89 250 L132 231 Q151 258 155 281 Q166 297 158 326
        L159 345 Q195 354 177 366 L128 366 Q138 345 123 327 L121 298 L94 276 Z""", base)
    return body, arm, left, right


def raven(art):
    body = cut(art, """
        M81 101 L80 62 L84 61 Q84 49 73 45 L82 38
        C91 3 151 -4 178 23 Q199 44 192 72
        Q235 110 230 146 Q209 116 167 114 L160 132
        Q177 139 164 149 L153 202 Q155 224 182 265 L174 282
        L146 293 L139 270 L131 294 L108 270 L91 297 L59 267
        Q46 259 8 279 Q3 277 6 263 Q-1 255 8 247 L27 234 L24 205 L25 174 L39 150
        L50 130 Q40 119 54 99 Z
        M56 202 L61 179 L68 173 L71 194 Z""")
    base = art.blank()
    paint(base, "M157 158 Q136 160 151 190 L163 204 L180 181 Q172 159 157 158 Z", "#352c2e")
    arm = cut(art, """
        M162 164 Q172 156 181 177 Q197 176 200 191 L213 184 L274 159
        Q284 161 278 166 L221 197 Q228 215 207 226
        Q201 228 192 216 L166 233 L154 209 Z""", base)
    base = art.blank()
    paint(base, "M78 219 L115 225 L83 301 L53 292 Z", "#28242a")
    left = cut(art, """
        M61 279 L84 295 L61 318 Q57 325 72 339
        Q54 349 32 325 Q28 309 48 297 Z""", base)
    base = art.blank()
    paint(base, "M126 212 L154 221 L173 288 L146 291 Z", "#322c32")
    right = cut(art, """
        M148 285 L175 277 Q185 322 193 318
        L207 314 Q228 325 161 338 L159 312 Z""", base)
    return body, arm, left, right


def drums(art):
    body = cut(art, """
        M63 111 L69 88 Q51 75 61 60 Q71 20 98 5
        Q130 1 154 47 L155 57 Q168 66 156 77 L147 111
        Q182 142 153 155 Q172 157 186 169 L172 193 Q156 192 151 168
        L132 215 L76 226 L47 185 L20 166 L33 145 Q7 116 63 111 Z""")
    hands = art.blank()
    paint(hands, "M142 160 Q179 168 201 177 L194 192 Q166 201 140 176 Z", "#53464a")
    paint(hands, "M24 165 L39 143 Q47 138 60 154 L46 188 Z", "#574344")
    action = cut(art, """
        M7 186 Q12 163 24 163 Q46 163 53 184 L93 196 L104 208
        L155 211 L185 170 L218 154 L245 107 Q251 106 254 111 L219 160
        Q233 166 205 193 Q255 189 272 215 Q271 255 245 289
        Q214 305 178 292 Q160 332 98 321 Q53 311 60 242 L61 232
        L33 201 Q11 199 7 186 Z""", hands)
    left = art.blank()
    paint(left, "M76 202 Q46 236 44 290 L65 304 L111 212 Z", "#523c34")
    left = cut(art, """
        M52 274 L71 303 L58 328 Q83 350 58 350 Q22 349 29 318 Z""", left)
    right = art.blank()
    paint(right, "M116 202 L142 204 Q179 261 170 319 L148 325 Z", "#493439")
    right = cut(art, """
        M150 320 L170 314 L171 320 Q209 336 182 341 L150 340 Z""", right)
    return body, action, left, right


def lantern(art):
    body = cut(art, """
        M90 31 Q86 10 124 7 Q157 14 174 42 L183 62 L177 119 L179 133
        Q160 153 146 200 Q175 250 175 279 L137 309 L134 285
        Q116 300 100 285 L88 308 L50 280 L48 266 L13 284 Q-3 281 31 245
        L19 187 Q18 174 29 166 L52 130 L46 121 Q51 114 65 114 L68 106
        L59 98 L80 56 L70 55 Z
        M55 211 L57 190 L66 180 L71 201 Z""")
    base = art.blank()
    paint(base, "M148 129 C122 133 134 175 166 160 L188 145 L183 127 Z", "#29383a")
    arm = cut(art, """
        M178 129 L211 111 Q240 82 254 117 Q258 128 249 135
        L249 156 L267 171 L263 181 L262 238 L251 253 L218 253
        Q205 241 208 171 L226 157 L221 139 Q184 171 160 160 Z""", base)
    left = art.blank()
    paint(left, "M85 244 L108 256 L78 307 L43 292 Z", "#23242c")
    left = cut(art, """
        M49 279 L79 293 L55 325 Q83 354 47 347 Q22 335 28 321 Z""", left)
    right = art.blank()
    paint(right, "M125 249 L148 239 L170 304 L143 316 Z", "#1b2026")
    right = cut(art, """
        M141 308 L170 291 L171 321 Q215 334 165 342 L146 341 Z""", right)
    return body, arm, left, right


def guard(art):
    body = cut(art, """
        M120 77 Q127 42 156 33 Q172 3 184 10 Q232 33 238 103
        Q266 112 223 132 L254 145 L254 155 L273 179 L281 193
        L274 244 Q271 272 246 252 L239 255 L184 270 L160 258
        L160 234 Q129 206 138 168 Q119 161 136 147
        Q116 136 121 106 Q85 95 120 77 Z
        M231 174 L219 166 L236 214 L243 239 L256 199 Z""")
    base = art.blank()
    paint(base, "M149 169 Q171 184 154 209 L137 225 L122 204 Z", "#433438")
    arm = cut(art, """
        M7 144 L99 210 Q111 197 117 214 L137 195 L147 217 L126 233
        Q147 247 128 259 Q118 262 98 240 Q70 258 87 226
        Q11 174 7 144 Z""", base)
    left = cut(art, """
        M164 237 L189 256 L175 283 L165 303 L150 341
        Q115 343 109 325 Q112 321 135 322 L138 294 Q138 280 148 273 Z""")
    right = cut(art, """
        M208 256 L235 245 L249 280 Q283 318 275 327
        Q251 352 242 341 L259 326 L226 302 L210 264 Z""")
    return body, arm, left, right


SOLDIERS = (brass, bell, raven, drums, lantern, guard)
