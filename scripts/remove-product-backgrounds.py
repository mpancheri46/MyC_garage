"""Write candidate cutouts and a review CSV. Run with rembg[cpu] and Pillow installed."""
import argparse
import csv
from io import BytesIO
from pathlib import Path

from PIL import Image
from rembg import new_session, remove


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source", type=Path)
    parser.add_argument("output", type=Path)
    args = parser.parse_args()
    source, output = args.source.resolve(), args.output.resolve()
    if not source.is_dir() or output == source or source in output.parents:
        parser.error("Use an existing source directory and a separate output directory.")
    if output.exists():
        parser.error("Use a new output directory to avoid overwriting previous candidates.")

    output.mkdir(parents=True)
    session = new_session("u2net")
    with (output / "revision.csv").open("w", encoding="utf-8-sig", newline="") as report:
        writer = csv.writer(report)
        writer.writerow(["original", "candidato", "revision"])
        for original in sorted(source.rglob("*")):
            if original.suffix.lower() not in {".png", ".jpg", ".jpeg", ".webp"} or not original.is_file():
                continue
            relative = original.relative_to(source)
            candidate = output / relative.parent / f"{relative.name}.png"
            try:
                result = remove(original.read_bytes(), session=session)
                with Image.open(BytesIO(result)) as image:
                    alpha = image.convert("RGBA").getchannel("A")
                    histogram = alpha.histogram()
                    coverage = sum(histogram[128:]) / (image.width * image.height)
                    status = "Revisar: recorte casi vacío" if coverage < .08 else (
                        "Revisar: quedó demasiado fondo" if coverage > .93 else "Revisar visualmente"
                    )
                candidate.parent.mkdir(parents=True, exist_ok=True)
                candidate.write_bytes(result)
                writer.writerow([relative, candidate.relative_to(output), status])
            except Exception as error:
                writer.writerow([relative, "", f"Error: {error}"])


if __name__ == "__main__":
    main()
