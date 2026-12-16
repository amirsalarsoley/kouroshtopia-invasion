"""Offline ink reconstruction for the 2x/4x sprite build. Never runs in-game."""
import hashlib
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image


class Ink:
    """Run Real-ESRGAN anime 6B on intact illustrations, before splitting joints."""

    def __init__(self, model):
        data = Path(model).read_bytes()
        if hashlib.sha256(data).hexdigest() != "d1b82f791f80a05168f8a9a3b3ae36d6093772ee332f751bb98c99ae69c5d7cc":
            raise ValueError("Use the RealESRGAN_x4plus_anime_6B.onnx export in Architecture.md")
        options = ort.SessionOptions()
        options.intra_op_num_threads = 5
        self.session = ort.InferenceSession(data, sess_options=options, providers=["CPUExecutionProvider"])

    def __call__(self, original):
        rgb = original.convert("RGB")
        # Reflection padding prevents dark halos on capes, boots and other
        # details at the image boundary. Never pass the old matte to the model.
        pixels = np.pad(np.asarray(rgb), ((10, 10), (10, 10), (0, 0)), mode="reflect")
        tensor = pixels.transpose(2, 0, 1)[None].astype("float32") / 255
        output = self.session.run(None, {"input": tensor})[0][0, :, 40:-40, 40:-40]
        ink = Image.fromarray(np.clip(output.transpose(1, 2, 0) * 255 + .5, 0, 255).astype("uint8"))
        # Keep some original brush texture on leather, brass and skin.
        return Image.blend(ink, rgb.resize(ink.size, Image.Resampling.BICUBIC), .12)

    def hud(self, directory, destination):
        for file in directory.glob("*.png"):
            original = Image.open(file)
            enhanced = self(original)
            if "A" in original.getbands():
                enhanced.putalpha(original.getchannel("A").resize(enhanced.size, Image.Resampling.BICUBIC))
            enhanced.save(destination / file.name, optimize=True)
