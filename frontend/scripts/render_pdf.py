from pathlib import Path
import sys

import fitz


input_path = Path(sys.argv[1])
output_dir = Path(sys.argv[2])
output_dir.mkdir(parents=True, exist_ok=True)

document = fitz.open(input_path)
for index, page in enumerate(document):
    pixmap = page.get_pixmap(matrix=fitz.Matrix(1.7, 1.7), alpha=False)
    pixmap.save(output_dir / f"bulletin-{index + 1}.png")

print(f"{len(document)} pages rendered to {output_dir}")
