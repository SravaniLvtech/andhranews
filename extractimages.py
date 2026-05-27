from pypdf import PdfReader
import os
import json

reader = PdfReader(r'C:\Users\mahendra.kondasani\Downloads\East Godavari District New Paper Clippings on 16-10-2025.pdf')

# Map pages to newspaper editions based on extracted text
page_editions = {
    1: ("andhrajyothi", "district"),
    2: ("eenadu", "district"),
    3: ("eenadu", "district"),
    4: ("eenadu", "district"),
    5: ("eenadu", "district"),
    6: ("eenadu", "main"),
    7: ("eenadu", "main"),
    8: ("eenadu", "main"),
    9: ("eenadu", "main"),
    10: ("sakshi", "district"),
    11: ("sakshi", "district"),
    12: ("sakshi", "district"),
    13: ("sakshi", "district"),
    14: ("sakshi", "main"),
    15: ("sakshi", "main"),
    16: ("andhrajyothi", "district"),
    17: ("andhrajyothi", "district"),
    18: ("andhrajyothi", "district"),
    19: ("andhrajyothi", "main"),
    20: ("andhra_prabha", "district"),
    21: ("andhra_prabha", "district"),
    22: ("andhra_prabha", "district"),
    23: ("andhra_prabha", "main"),
}

output_dir = "D:/Projects/newspaper/front/public/images"
os.makedirs(output_dir, exist_ok=True)

image_index = []
total = 0

for page_num, page in enumerate(reader.pages, start=1):
    newspaper, edition = page_editions.get(page_num, ("unknown", "unknown"))
    for img_idx, image in enumerate(page.images):
        ext = image.name.split('.')[-1] if '.' in image.name else 'jpg'
        filename = f"{newspaper}_{edition}_p{page_num}_{img_idx+1}.{ext}"
        filepath = os.path.join(output_dir, filename)
        with open(filepath, "wb") as f:
            f.write(image.data)
        pil = image.image
        width, height = pil.size if pil else (0, 0)
        entry = {
            "id": f"{newspaper}_{edition}_p{page_num}_{img_idx+1}",
            "file": filename,
            "url": f"/images/{filename}",
            "newspaper": newspaper,
            "edition": edition,
            "page": page_num,
            "index": img_idx + 1,
            "width": width,
            "height": height,
            "date": "2025-10-16",
            "district": "East Godavari",
            "location": "Rajamahendravaram"
        }
        image_index.append(entry)
        total += 1
        print(f"Saved: {filename} ({width}x{height})")

# Save index file
index_path = "D:/Projects/newspaper/front/data/clippings.json"
os.makedirs(os.path.dirname(index_path), exist_ok=True)
with open(index_path, "w", encoding="utf-8") as f:
    json.dump({
        "date": "2025-10-16",
        "district": "East Godavari",
        "location": "Rajamahendravaram",
        "totalImages": total,
        "clippings": image_index
    }, f, ensure_ascii=False, indent=2)

print(f"\nTotal images extracted: {total}")
print(f"Index saved to: {index_path}")