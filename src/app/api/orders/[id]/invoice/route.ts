import { NextResponse } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { connectDb } from "@/lib/db";
import { OrderModel } from "@/models/Order";

export const runtime = "nodejs";

function formatPrice(n: number) {
  return "Rs. " + Number(n).toFixed(2);
}

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await connectDb();
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const isThermal = searchParams.get("type") === "thermal";

    const order = await OrderModel.findById(id).lean();
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    // Create PDF document
    const pdfDoc = await PDFDocument.create();
    const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

    // Page dimensions
    const pageWidth = isThermal ? 226.77 : 595.28; // 80mm thermal or A4
    const pageHeight = isThermal ? 800 : 841.89;
    const margin = isThermal ? 15 : 40;
    const contentWidth = pageWidth - margin * 2;

    const page = pdfDoc.addPage([pageWidth, pageHeight]);
    let y = pageHeight - margin;

    const black = rgb(0, 0, 0);
    const gray = rgb(0.4, 0.4, 0.4);

    const orderNo = order._id.toString().slice(-6).toUpperCase();
    const createdAt = order.createdAt
      ? new Date(order.createdAt).toLocaleString("en-IN")
      : new Date().toLocaleString("en-IN");
    const paid = order.payment?.status === "paid";

    // --- Helper to draw centered text ---
    function drawCentered(text: string, yPos: number, size: number, f = font, color = black) {
      const w = f.widthOfTextAtSize(text, size);
      page.drawText(text, { x: margin + (contentWidth - w) / 2, y: yPos, size, font: f, color });
    }

    // --- Helper to draw right-aligned text ---
    function drawRight(text: string, yPos: number, size: number, f = font, color = black) {
      const w = f.widthOfTextAtSize(text, size);
      page.drawText(text, { x: pageWidth - margin - w, y: yPos, size, font: f, color });
    }

    // ========== HEADER ==========
    const titleSize = isThermal ? 13 : 18;
    drawCentered("The Snack Shakes Cafe", y, titleSize, fontBold);
    y -= titleSize + 4;

    const tagSize = isThermal ? 7 : 10;
    drawCentered("Fresh & Hot - Made to Order", y, tagSize, font, gray);
    y -= tagSize + 12;

    // ========== ORDER INFO ==========
    const infoSize = isThermal ? 8 : 10;
    const lineH = infoSize + 4;

    page.drawText(`Order: #${orderNo}`, { x: margin, y, size: infoSize, font, color: black });
    y -= lineH;
    page.drawText(`Date: ${createdAt}`, { x: margin, y, size: infoSize, font, color: black });
    y -= lineH;
    page.drawText(`Type: ${order.orderType === "dine-in" ? "Dine-in" : "Takeaway"}`, { x: margin, y, size: infoSize, font, color: black });
    y -= lineH;
    page.drawText(`Payment: ${paid ? "PAID" : "UNPAID"}`, { x: margin, y, size: infoSize, font, color: black });
    y -= lineH + 6;

    // ========== ITEMS HEADER ==========
    const headerSize = isThermal ? 9 : 11;
    page.drawText("Items", { x: margin, y, size: headerSize, font: fontBold, color: black });
    y -= headerSize + 6;

    // Column positions
    const colName = margin;
    const colQty = margin + Math.round(contentWidth * 0.6);
    const colAmt = pageWidth - margin;

    // Table header row
    const thSize = isThermal ? 7 : 9;
    page.drawText("Item", { x: colName, y, size: thSize, font, color: gray });
    page.drawText("Qty", { x: colQty, y, size: thSize, font, color: gray });
    drawRight("Total", y, thSize, font, gray);
    y -= thSize + 4;

    // Separator line
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageWidth - margin, y },
      thickness: 0.5,
      color: rgb(0.85, 0.85, 0.85),
    });
    y -= 8;

    // ========== ITEM ROWS ==========
    const rowSize = isThermal ? 8 : 10;
    const rowH = rowSize + 6;

    for (const it of order.items ?? []) {
      const lineTotal = (it.qty || 0) * (it.unitPrice || 0);
      const itemName = (it.name || "Item").substring(0, isThermal ? 18 : 40);

      page.drawText(itemName, { x: colName, y, size: rowSize, font, color: black });
      page.drawText(String(it.qty || 0), { x: colQty, y, size: rowSize, font, color: black });
      drawRight(formatPrice(lineTotal), y, rowSize);
      y -= rowH;
    }

    // Separator line
    y -= 2;
    page.drawLine({
      start: { x: margin, y },
      end: { x: pageWidth - margin, y },
      thickness: 0.5,
      color: rgb(0.85, 0.85, 0.85),
    });
    y -= 12;

    // ========== TOTALS ==========
    const subtotal = order.totals?.subtotal || 0;
    const discount = order.totals?.discount || 0;
    const total = order.totals?.total || 0;

    const totalSize = isThermal ? 9 : 10;
    drawRight(`Subtotal: ${formatPrice(subtotal)}`, y, totalSize);
    y -= totalSize + 4;

    if (discount > 0) {
      drawRight(`Discount: -${formatPrice(discount)}`, y, totalSize);
      y -= totalSize + 4;
    }

    const grandSize = isThermal ? 11 : 13;
    drawRight(`Total: ${formatPrice(total)}`, y, grandSize, fontBold);
    y -= grandSize + 20;

    // ========== FOOTER ==========
    const footerSize = isThermal ? 7 : 9;
    drawCentered("Thank you for your visit!", y, footerSize, font, gray);

    // Serialize to bytes
    const pdfBytes = await pdfDoc.save();

    return new NextResponse(Buffer.from(pdfBytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `inline; filename="Invoice_${id.slice(-6)}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Thermal Print Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error during PDF generation" },
      { status: 500 }
    );
  }
}
