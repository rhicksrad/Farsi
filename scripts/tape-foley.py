"""Render Side B cues with NumPy and ffmpeg, as used by book-audio.py.

Run from the repository root. All sound is synthesized here. Each track has a
separate seed, so editing a scene doesn't change the sound of another one.
"""

from pathlib import Path
import re
import subprocess

import numpy as np


RATE = 44100
TAU = 2 * np.pi
OUT = Path("public/book/foley")


def clock(seconds):
    return np.arange(round(seconds * RATE)) / RATE


def add(mix, when, signal):
    start = round(when * RATE)
    fragment = mix[start:start + len(signal)]
    fragment += signal[:len(fragment)]


def noise(t, low, high):
    # Smooth band edges keep short transients free of ringing.
    hz = np.fft.rfftfreq(len(t), 1 / RATE)
    gain = (1 - np.exp(-(hz / low) ** 2)) * np.exp(-(hz / high) ** 2)
    spectrum = np.fft.rfft(rng.normal(size=len(t))) * gain
    return np.fft.irfft(spectrum, n=len(t)) / np.sqrt(np.mean(gain ** 2))


def fade(t, attack, release):
    age = np.minimum(t / attack, (t[-1] - t) / release)
    return np.sin(np.pi / 2 * np.minimum(age, 1)) ** 2


def room(sound, tail, amount, rolloff):
    # Direct path, three early wall reflections and diffuse late reflections.
    t = clock(tail)
    ir = noise(t, 130, rolloff) * fade(t, tail * .07, .05) * np.exp(-6.9 * t / tail)
    ir *= amount / np.linalg.norm(ir)
    for delay, weight in [(.026, .5), (.052, -.32), (.088, .23)]:
        ir[round(delay * tail * RATE)] += amount * weight
    ir[0] = 1
    n = len(sound) + len(ir)
    return np.fft.irfft(np.fft.rfft(sound, n) * np.fft.rfft(ir, n), n)[:len(sound)]


def cassette(mix, stop):
    # Spring, button, then the head engaging. The release reverses the action.
    start = len(mix) / RATE - .28 if stop else .016
    clicks = [(.0, .55, 580), (.042, 1, 247), (.064, .39, 422), (.093, .25, 765)]
    t = clock(.115)
    for offset, force, pitch in clicks:
        clack = .72 * np.sin(TAU * pitch * (t + .00028 * np.sin(275 * t)))
        clack += noise(t, 190, 2800) * .4 + np.sin(TAU * pitch * 2.23 * t) * .25
        clack *= np.exp(-110 * t)
        clack += .4 * noise(t, 1300, 6100) * np.exp(-480 * t)
        add(mix, start + (.093 - offset if stop else offset),
            clack * force * fade(t, .00052, .01))
    t = clock(len(mix) / RATE - (.24 if stop else .085))
    hiss = .016 * noise(t, 1100, 6800) + .013 * noise(t, 70, 350)
    motor = .011 * np.sin(TAU * (109 * t - .16 * np.sin(13 * t)))
    add(mix, 0 if stop else .085, (hiss + motor) * fade(t, .03, .02 if stop else .2))


def tea(mix, scene):
    # Slightly split resonances of the rim make the glass shimmer. The spoon
    # damps the first taps. Only the last tap rings freely at the end.
    taps = {
        "0": [(.37, .55), (.61, .94), (.92, .54), (1.21, .82)],
        "5": [(.46, .47), (.79, .79)],
        "end": [(.09, .51), (.4, .8), (.7, .48)],
    }[scene]
    for index, (at, force) in enumerate(taps):
        decay = .44 if index == len(taps) - 1 and scene != "0" else .151
        t = clock(5 * decay)
        vibration = .8 * np.sin(TAU * 987 * t) + .37 * np.sin(TAU * 992.7 * t)
        vibration *= np.exp(-t / decay)
        for hz, amp, tau in [(2349, .31, .085), (3898, .124, .041), (4567, .065, .027)]:
            vibration += amp * np.sin(TAU * hz * t) * np.exp(-t / tau)
        impact = noise(t, 310, 3450) * .52 * np.exp(-t / .008)
        impact += .35 * np.sin(TAU * 368 * t) * np.exp(-t / .033)
        add(mix, at, (impact + vibration) * fade(t, .0009, .042) * force)
    t = clock(.87)
    swirl = .052 * noise(t, 390, 1440) * (1 + .6 * np.sin(TAU * 3.87 * t))
    add(mix, max(.01, taps[0][0] - .1), swirl * fade(t, .24, .23))


def qanat(mix):
    t = clock(2.15)
    wash = noise(t, 240, 1650) * .091 + noise(t, 110, 415) * .052
    wash *= 1 + .13 * np.sin(t * 15) + .22 * np.sin(t * 4)
    add(mix, .12, wash * fade(t, .28, .47))
    # Air bubbles resonate at a rising pitch as they shrink. Most are tiny,
    # with three more distinct drops landing in the tunnel.
    bubbles = [(rng.uniform(.25, 2.01), rng.uniform(420, 3200),
                rng.uniform(.024, .103), rng.uniform(.003, .012)) for _ in range(440)]
    bubbles += [(.49, 690, .55, .03), (1.04, 880, .41, .029), (1.67, 522, .57, .037)]
    for at, hz, gain, tau in bubbles:
        t = clock(tau * 6)
        drop = np.sin(TAU * hz * (t + .28 * t ** 2 / tau)) * np.exp(-t / tau)
        add(mix, at, gain * drop * fade(t, .0018, .004))


def street(mix):
    t = clock(1.96)
    plaza = .088 * noise(t, 110, 590) + .023 * noise(t, 720, 2400)
    add(mix, .1, plaza * fade(t, .25, .4))
    # A tilted shop bell swings back against the clapper.
    for at, gain, offset in [(.35, .93, 0), (.62, .61, 9), (.94, .27, -5)]:
        t = clock(1.36)
        bell = noise(t, 520, 4100) * .38 * np.exp(-185 * t)
        for hz, amp, tau in [(456, .33, .17), (891, .83, .26), (1096, .29, .14),
                             (1807, .42, .13), (2651, .17, .075)]:
            bell += amp * np.sin(TAU * (hz + offset) * t) * np.exp(-t / tau)
        add(mix, at, gain * bell * fade(t, .001, .035))
    for at, hz in [(1.18, 2220), (1.32, 2630), (1.51, 2100)]:
        t = clock(.102)
        chirp = np.sin(TAU * (t * hz + 15 * (t / .102) ** 2 + .37 * np.sin(t * 97)))
        add(mix, at, .078 * chirp * fade(t, .045, .054))


def rain(mix):
    t = clock(2.21)
    curtain = .105 * noise(t, 450, 4400) + .081 * noise(t, 127, 680)
    add(mix, .08, curtain * fade(t, .3, .42) * (1 + .14 * np.sin(t * 8)))
    for _ in range(590):
        at = rng.uniform(.21, 2.04)
        hz = rng.uniform(550, 3450)
        t = clock(.05)
        splash = noise(t, .55 * hz, 1.52 * hz) + .61 * np.sin(TAU * hz * t)
        gain = .055 + .44 * rng.random() ** 8
        add(mix, at, splash * gain * np.exp(-t * 190) * fade(t, .0007, .005))
    t = clock(1.75)
    roll = noise(t, 62, 171) * .226 + noise(t, 150, 310) * .07
    add(mix, .49, roll * fade(t, .17, 1.02) * (1 + .32 * np.sin(t * 26)))


def robot(mix):
    # A small motor winds up, a hopeful question, then the pitch droops.
    t = clock(.49)
    servo = noise(t, 280, 1230) * .1 + np.sin(TAU * (119 * t + 345 * t ** 2)) * .18
    add(mix, .12, servo * fade(t, .08, .2))
    for at, start, end, seconds in [(.35, 349, 523, .102), (.501, 523, 695, .122),
                                    (.704, 784, 930, .196), (1.19, 494, 466, .125),
                                    (1.38, 392, 145, .46)]:
        t = clock(seconds)
        phase = TAU * (start * t + (end - start) * t ** 2 / (2 * seconds))
        tone = .46 * np.sin(phase + .59 * np.sin(phase * 2)) + .12 * np.sin(phase * .5)
        tone *= 1 + .15 * np.sin(TAU * 29 * t)
        add(mix, at, tone * fade(t, .013, seconds * .29))


def render(scene):
    seconds = {"0": 1.97, "1": 2.42, "2": 2.13, "3": 2.38,
               "4": 2.05, "5": 2.54, "end": 2.48}[scene]
    t = clock(seconds)
    sound = np.zeros_like(t)
    if scene in ("0", "5", "end"):
        tea(sound, scene)
    else:
        {"1": qanat, "2": street, "3": rain, "4": robot}[scene](sound)
    if scene == "1":
        sound = room(sound, 1.16, .88, 1450)
    else:
        sound = room(sound, .39, .31, 3100)
    sound *= fade(t, .03, .24)
    cassette(sound, scene == "end")
    # Measure the actual mix, including transient weighting, then trim against
    # both a loudness goal and a peak ceiling before the final MP3 encode.
    raw = ["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "1", "-i", "-"]
    pcm = sound.astype("<f4").tobytes()
    meter = subprocess.run(raw + ["-loglevel", "info", "-filter:a", "ebur128=peak=true",
                                  "-f", "null", "-"], input=pcm, capture_output=True, check=True)
    summary = meter.stderr.decode().rsplit("Summary:", 1)[-1]
    loudness = float(re.search(r"I:\s+([-.\d]+) LUFS", summary)[1])
    peak = float(re.search(r"Peak:\s+([-.\d]+) dBFS", summary)[1])
    target = -27 if scene in ("5", "end") else -25
    trim = min(target - loudness, -10 - peak)
    subprocess.run(raw + ["-af", f"volume={trim:.2f}dB", "-b:a", "96k", "-y",
                          str(OUT / f"{scene}.mp3")], input=pcm, check=True)


if __name__ == "__main__":
    OUT.mkdir(exist_ok=True, parents=True)
    for index, name in enumerate(["0", "1", "2", "3", "4", "5", "end"]):
        rng = np.random.default_rng(1979 + index)
        render(name)
