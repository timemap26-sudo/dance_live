"""把 Dela Gothic One 縮成只含介面用字：python tools/build-fonts.py <原始字型.ttf>"""
import glob, subprocess, sys
text = "".join(open(f, encoding="utf-8").read() for f in ["index.html", *glob.glob("js/*.js")])
chars = "".join(sorted(set(text) | set(map(chr, range(32, 127)))))
subprocess.run([sys.executable, "-m", "fontTools.subset", sys.argv[1], f"--text={chars}",
                "--flavor=woff2", "--output-file=fonts/dela.woff2"], check=True)
