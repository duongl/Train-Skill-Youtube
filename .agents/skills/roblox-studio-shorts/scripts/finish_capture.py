"""Mux a clean, portrait Studio recording with its matching approved soundtrack."""
import argparse
import json
from pathlib import Path
import subprocess
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[4] / 'scripts'))
from video_qc import check_work, check_video


def stream(path):
    command = ['ffprobe', '-v', 'error', '-select_streams', 'v:0',
               '-show_entries', 'stream=width,height,duration', '-of', 'json', str(path)]
    return json.loads(subprocess.check_output(command))['streams'][0]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('capture', type=Path)
    parser.add_argument('preview', type=Path)
    parser.add_argument('work', type=Path)
    parser.add_argument('--start', type=float, required=True)
    args = parser.parse_args()
    work = check_work(args.work)
    dst = work / 'studio-candidate.mp4'
    sources = [args.capture.resolve(), args.preview.resolve()]
    if dst.resolve() in sources or sources[0] == sources[1]:
        parser.error('Use separate files for the recording, approved sound source and mix')
    video = stream(args.capture)
    duration = float(stream(args.preview)['duration'])
    if abs(video['width'] * 16 / (video['height'] * 9) - 1) > .003:
        parser.error('Record the portrait viewport only')
    if not 0 <= args.start <= float(video['duration']) - duration + .02:
        parser.error('Check recording start and duration')
    subprocess.run([
        'ffmpeg', '-v', 'error', '-y', '-ss', str(args.start), '-i', str(args.capture),
        '-i', str(args.preview), '-map', '0:v:0', '-map', '1:a:0', '-map_metadata', '-1',
        '-vf', 'fps=30,scale=1080:1920:out_color_matrix=bt709,setsar=1,format=yuv420p',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '18', '-maxrate', '10M',
        '-bufsize', '20M', '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',
        '-c:a', 'copy', '-t', str(duration), '-movflags', '+faststart',
        str(dst)], check=True)
    check_video(dst, (1080, 1920), duration)


if __name__ == '__main__':
    main()
