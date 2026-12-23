"""เพลงประกอบ: เปียโนเบา ๆ ช่วงกลางคืน → อูคูเลเลเข้าจังหวะแรกตรง 5.98 วิ (พระอาทิตย์ระเบิดแสง) → จบพร้อมคลิป
ใช้เพลงที่สร้างไว้แล้วใน hf-lesson3/assets/bgm (ACE-Step ไม่มีลิขสิทธิ์คนอื่น) ยาวไม่พอจึงวนซ้ำ 1 วรรค"""
import pathlib, subprocess
import numpy as np
R = pathlib.Path(__file__).resolve().parents[1]; A = R.parent / "hf-lesson3/assets/bgm"; SR = 48000; N = 50 * SR
def load(n): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(A / n), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2).copy()
u, p = load("a-ukulele.flac"), load("b-piano.flac"); m = u.mean(1)
env = np.array([np.sqrt((m[i:i + 480] ** 2).mean()) for i in range(0, 6 * SR, 480)]); hit = int(np.argmax(np.diff(env[380:])) + 380) * 480
cut = hit + int(12 * 60 / 104 * 4 * SR); seg = m[cut - SR:cut + SR]
lag = max(range(int(6.6 * SR), int(7.2 * SR), 4), key=lambda L: float(np.dot(seg[::4], m[cut - L - SR:cut - L + SR][::4]))); r = np.corrcoef(seg, m[cut - lag - SR:cut - lag + SR])[0, 1]
x = int(0.03 * SR); k = np.linspace(0, 1, x)[:, None]
u = np.concatenate([u[:cut - x], u[cut - x:cut] * (1 - k) + u[cut - lag - x:cut - lag] * k, u[cut - lag:]])
o = np.zeros((N, 2), np.float32); at = int(5.98 * SR) - hit; t = u[:N - at]; o[at:at + len(t)] += t
n = int(5.9 * SR); o[:n] += p[:n] * 0.5 * np.minimum(1, (n - np.arange(n)) / (0.8 * SR))[:, None]; f = int(0.6 * SR); o[-f:] *= np.linspace(1, 0, f)[:, None]
print("hit", round(hit / SR, 2), "lag", round(lag / SR, 3), "corr", round(float(r), 2))
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "volume=-1.5dB,alimiter=limit=0.7:level=false", str(R / "assets/bgm.wav")], input=o.tobytes(), check=True)
