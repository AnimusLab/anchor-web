import fitz, os, sys

src = r"docs/commercial/package"

# Clients receive exactly two files. Per-document PDFs are build intermediates.
checkout = ["02-invoice.pdf", "03-receipt.pdf"]
contract = [
    "00-document-index.pdf",
    "01-order-form.pdf",
    "04-msa.pdf",
    "05-dpa.pdf",
    "06-sla.pdf",
    "07-security-schedule.pdf",
    "08-acceptable-use-policy.pdf",
    "10-terms.pdf",
    "11-privacy.pdf",
    "12-refund.pdf",
]


def merge(files, dest_name):
    out = fitz.open()
    for f in files:
        d = fitz.open(os.path.join(src, f))
        out.insert_pdf(d)
        d.close()
    dest = os.path.join(src, dest_name)
    out.save(dest, garbage=4, deflate=True)
    print("merged", out.page_count, "pages ->", dest_name)
    out.close()


merge(checkout, "Anchor-Checkout-Receipt-ANC-INV-2026-0104.pdf")
merge(contract, "Anchor-Contract-ANC-PKG-2026-0104.pdf")

stale = os.path.join(src, "Anchor-Contract-Package-ANC-PKG-2026-0104.pdf")
if os.path.exists(stale):
    os.remove(stale)
    print("removed stale combined package")

