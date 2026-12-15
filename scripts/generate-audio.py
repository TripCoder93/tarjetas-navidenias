"""
Generador de 3 pistas instrumentales navideñas de dominio público en formato WAV
con timbre suave de caja de música / celesta y acompañamiento cálido.
Usa únicamente la librería estándar de Python.
"""

import math
import os
import struct
import wave

SAMPLE_RATE = 22050
OUTPUT_DIR = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public", "audio")

NOTE_FREQ = {
    "REST": 0.0,
    "C3": 130.81, "D3": 146.83, "E3": 164.81, "F3": 174.61, "G3": 196.00, "A3": 220.00, "B3": 246.94,
    "C4": 261.63, "D4": 293.66, "E4": 329.63, "F4": 349.23, "F#4": 369.99, "G4": 392.00, "A4": 440.00, "Bb4": 466.16, "B4": 493.88,
    "C5": 523.25, "D5": 587.33, "E5": 659.25, "F5": 698.46, "F#5": 739.99, "G5": 783.99, "A5": 880.00,
}


def render_note(freq: float, duration_sec: float, volume: float, is_bass: bool = False) -> list[float]:
    n_samples = int(SAMPLE_RATE * duration_sec)
    if freq <= 0.0:
        return [0.0] * n_samples

    samples = [0.0] * n_samples
    attack = min(0.018, duration_sec * 0.12)
    decay_rate = 2.6 if not is_bass else 1.8

    for i in range(n_samples):
        t = i / SAMPLE_RATE
        # Envolvente suave de campana / celesta
        env_attack = min(1.0, t / attack) if attack > 0 else 1.0
        env_decay = math.exp(-decay_rate * t)
        # Ligero fade-out al final para evitar clics
        tail = 1.0
        remaining = duration_sec - t
        if remaining < 0.03:
            tail = max(0.0, remaining / 0.03)

        env = env_attack * env_decay * tail

        if is_bass:
            val = (
                0.75 * math.sin(2.0 * math.pi * freq * t)
                + 0.25 * math.sin(2.0 * math.pi * (freq * 2.0) * t)
            )
        else:
            val = (
                0.72 * math.sin(2.0 * math.pi * freq * t)
                + 0.20 * math.sin(2.0 * math.pi * (freq * 2.0) * t) * math.exp(-1.5 * t)
                + 0.08 * math.sin(2.0 * math.pi * (freq * 3.0) * t) * math.exp(-3.0 * t)
            )
        samples[i] = val * env * volume
    return samples


def mix_tracks(events: list[tuple[float, str, float, float, bool]], total_duration: float) -> list[float]:
    total_samples = int(SAMPLE_RATE * total_duration)
    buffer = [0.0] * total_samples

    for start_sec, note_name, dur_sec, vol, is_bass in events:
        freq = NOTE_FREQ.get(note_name, 0.0)
        rendered = render_note(freq, dur_sec, vol, is_bass=is_bass)
        start_idx = int(start_sec * SAMPLE_RATE)
        for j, s in enumerate(rendered):
            idx = start_idx + j
            if 0 <= idx < total_samples:
                buffer[idx] += s

    # Normalización suave + fade in/out global para loop limpio
    peak = max((abs(x) for x in buffer), default=1.0)
    scale = 0.78 / peak if peak > 0.78 else 1.0
    fade_samples = int(0.08 * SAMPLE_RATE)

    for i in range(total_samples):
        s = buffer[i] * scale
        if i < fade_samples:
            s *= i / fade_samples
        elif i >= total_samples - fade_samples:
            s *= (total_samples - 1 - i) / fade_samples
        buffer[i] = max(-0.98, min(0.98, s))

    return buffer


def save_wav(filename: str, samples: list[float]) -> None:
    os.makedirs(OUTPUT_DIR, exist_ok=True)
    path = os.path.join(OUTPUT_DIR, filename)
    with wave.open(path, "w") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        pcm = bytearray()
        for s in samples:
            pcm.extend(struct.pack("<h", int(s * 32767)))
        wf.writeframes(bytes(pcm))


def build_noche_de_paz() -> None:
    # Compas 3/4, tempo tranquilo (negra = 0.56s)
    b = 0.56
    melody = [
        ("G4", 1.5), ("A4", 0.5), ("G4", 1.0), ("E4", 3.0),
        ("G4", 1.5), ("A4", 0.5), ("G4", 1.0), ("E4", 3.0),
        ("D5", 2.0), ("D5", 1.0), ("B4", 3.0),
        ("C5", 2.0), ("C5", 1.0), ("G4", 3.0),
        ("A4", 2.0), ("A4", 1.0), ("C5", 1.5), ("B4", 0.5), ("A4", 1.0),
        ("G4", 1.5), ("A4", 0.5), ("G4", 1.0), ("E4", 3.0),
        ("A4", 2.0), ("A4", 1.0), ("C5", 1.5), ("B4", 0.5), ("A4", 1.0),
        ("G4", 1.5), ("A4", 0.5), ("G4", 1.0), ("E4", 3.0),
        ("D5", 2.0), ("D5", 1.0), ("F5", 1.5), ("D5", 0.5), ("B4", 1.0),
        ("C5", 3.0), ("E5", 3.0),
        ("C5", 1.5), ("G4", 0.5), ("E4", 1.0), ("G4", 1.5), ("F4", 0.5), ("D4", 1.0),
        ("C4", 4.5), ("REST", 1.5),
    ]
    chords = [
        (0, "C3", 6), (6, "C3", 6), (12, "G3", 6), (18, "C3", 6),
        (24, "F3", 6), (30, "C3", 6), (36, "F3", 6), (42, "C3", 6),
        (48, "G3", 6), (54, "C3", 6), (60, "G3", 6), (66, "C3", 6),
    ]

    events = []
    t_beats = 0.0
    for note, beats in melody:
        events.append((t_beats * b, note, beats * b * 1.15, 0.55, False))
        t_beats += beats

    for start_b, root, beats in chords:
        events.append((start_b * b, root, beats * b, 0.24, True))

    samples = mix_tracks(events, t_beats * b + 0.4)
    save_wav("noche-de-paz.wav", samples)


def build_jingle_bells() -> None:
    # Compas 4/4 alegre y suave (negra = 0.36s)
    b = 0.36
    melody = [
        ("E4", 1), ("E4", 1), ("E4", 2),
        ("E4", 1), ("E4", 1), ("E4", 2),
        ("E4", 1), ("G4", 1), ("C4", 1.5), ("D4", 0.5), ("E4", 4),
        ("F4", 1), ("F4", 1), ("F4", 1.5), ("F4", 0.5),
        ("F4", 1), ("E4", 1), ("E4", 1), ("E4", 0.5), ("E4", 0.5),
        ("E4", 1), ("D4", 1), ("D4", 1), ("E4", 1), ("D4", 2), ("G4", 2),
        ("E4", 1), ("E4", 1), ("E4", 2),
        ("E4", 1), ("E4", 1), ("E4", 2),
        ("E4", 1), ("G4", 1), ("C4", 1.5), ("D4", 0.5), ("E4", 4),
        ("F4", 1), ("F4", 1), ("F4", 1.5), ("F4", 0.5),
        ("F4", 1), ("E4", 1), ("E4", 1), ("E4", 0.5), ("E4", 0.5),
        ("G4", 1), ("G4", 1), ("F4", 1), ("D4", 1), ("C4", 4), ("REST", 2),
    ]
    chords = [
        (0, "C3", 4), (4, "C3", 4), (8, "C3", 4), (12, "C3", 4),
        (16, "F3", 4), (20, "C3", 4), (24, "D3", 4), (28, "G3", 4),
        (32, "C3", 4), (36, "C3", 4), (40, "C3", 4), (44, "C3", 4),
        (48, "F3", 4), (52, "C3", 4), (56, "G3", 4), (60, "C3", 4),
    ]

    events = []
    t_beats = 0.0
    for note, beats in melody:
        events.append((t_beats * b, note, beats * b * 1.1, 0.55, False))
        t_beats += beats

    for start_b, root, beats in chords:
        events.append((start_b * b, root, beats * b, 0.22, True))

    samples = mix_tracks(events, t_beats * b + 0.3)
    save_wav("jingle-bells.wav", samples)


def build_feliz_navidad() -> None:
    # "We Wish You a Merry Christmas" (3/4, negra = 0.40s)
    b = 0.40
    melody = [
        ("D4", 1),
        ("G4", 1), ("G4", 0.5), ("A4", 0.5), ("G4", 0.5), ("F#4", 0.5),
        ("E4", 1), ("E4", 1), ("E4", 1),
        ("A4", 1), ("A4", 0.5), ("B4", 0.5), ("A4", 0.5), ("G4", 0.5),
        ("F#4", 1), ("D4", 1), ("D4", 1),
        ("B4", 1), ("B4", 0.5), ("C5", 0.5), ("B4", 0.5), ("A4", 0.5),
        ("G4", 1), ("E4", 1), ("D4", 0.5), ("D4", 0.5),
        ("E4", 1), ("A4", 1), ("F#4", 1),
        ("G4", 2), ("D4", 1),
        ("G4", 1), ("G4", 1), ("G4", 1),
        ("F#4", 2), ("F#4", 1),
        ("G4", 1), ("F#4", 1), ("E4", 1),
        ("D4", 2), ("A4", 1),
        ("B4", 1), ("A4", 1), ("G4", 1),
        ("D5", 1), ("D4", 1), ("D4", 0.5), ("D4", 0.5),
        ("E4", 1), ("A4", 1), ("F#4", 1),
        ("G4", 3), ("REST", 1.5),
    ]
    chords = [
        (1, "G3", 3), (4, "C3", 3), (7, "A3", 3), (10, "D3", 3),
        (13, "G3", 3), (16, "E3", 3), (19, "C3", 3), (22, "G3", 3),
        (25, "G3", 3), (28, "D3", 3), (31, "A3", 3), (34, "D3", 3),
        (37, "G3", 3), (40, "D3", 3), (43, "C3", 3), (46, "G3", 3),
    ]

    events = []
    t_beats = 0.0
    for note, beats in melody:
        events.append((t_beats * b, note, beats * b * 1.1, 0.55, False))
        t_beats += beats

    for start_b, root, beats in chords:
        events.append((start_b * b, root, beats * b, 0.22, True))

    samples = mix_tracks(events, t_beats * b + 0.3)
    save_wav("feliz-navidad.wav", samples)


if __name__ == "__main__":
    build_noche_de_paz()
    build_jingle_bells()
    build_feliz_navidad()
    print(f"Audio navideño generado en {OUTPUT_DIR}")
