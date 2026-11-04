import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import html2canvas from "html2canvas";
import { OrderRecord } from "./db";
import { BILL_LOGO_BASE64 } from "./logoData";

/**
 * Capture a luxury DOM invoice element and convert to a crystal-clear single-page PDF.
 * This guarantees 100% visual fidelity matching the on-screen luxury UI!
 */
export async function generateLuxuryElementPdf(element: HTMLElement, filename: string): Promise<File> {
  const canvas = await html2canvas(element, {
    scale: 2,
    useCORS: true,
    allowTaint: true,
    backgroundColor: "#ffffff",
    logging: false,
    windowWidth: 1024,
  });

  const imgData = canvas.toDataURL("image/jpeg", 0.95);
  const pdf = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 8;
  const contentWidth = pageWidth - margin * 2;
  const contentHeight = (canvas.height * contentWidth) / canvas.width;

  let targetDoc = pdf;
  // If slightly taller than A4, create custom 1-page height so it fits seamlessly on 1 PAGE!
  if (contentHeight > pageHeight - margin * 2) {
    targetDoc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: [pageWidth, contentHeight + margin * 2],
    });
  }

  targetDoc.addImage(imgData, "JPEG", margin, margin, contentWidth, contentHeight);
  const blob = targetDoc.output("blob");
  return new File([blob], filename, { type: "application/pdf" });
}

/**
 * Vector jsPDF luxury fallback with Royal Navy & Gold styling.
 */
export async function createOrderPdfBlob(bill: OrderRecord, isFinal: boolean): Promise<File> {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;
  const contentWidth = pageWidth - margin * 2;

  // 1. Royal Navy Header Container (Image 2)
  const headerHeight = 28;
  doc.setFillColor(7, 25, 43); // Royal Deep Navy #07192b
  doc.roundedRect(margin, 10, contentWidth, headerHeight, 3, 3, "F");

  // Gold accent line at the bottom of header
  doc.setFillColor(223, 167, 66); // Gold #dfa742
  doc.rect(margin, 10 + headerHeight - 1.5, contentWidth, 1.5, "F");

  // Shop Brand / Monogram
  let textLeft = margin + 5;
  try {
    if (BILL_LOGO_BASE64) {
      doc.addImage(BILL_LOGO_BASE64, "PNG", textLeft, 13, 24, 18);
      textLeft += 27;
    }
  } catch (e) {
    console.warn("Logo skipped in PDF", e);
  }

  // Header Title
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text("RAGHAV JEWELLERS", textLeft, 18);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(223, 167, 66);
  doc.text("Gold ◆ Diamond ◆ Silver ◆ Custom Jewellery", textLeft, 22.5);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(203, 213, 225);
  doc.text("Village Kurar, Panipat  |  +91 86077 77477", textLeft, 26.5);

  // Right Header Badge: Order Type
  const badgeTitle = isFinal ? "FINAL RETAIL INVOICE" : "ORDER BOOKING SLIP";
  const badgeWidth = 46;
  const badgeHeight = 7;
  const badgeX = pageWidth - margin - badgeWidth - 4;
  doc.setFillColor(250, 229, 185); // Soft gold capsule
  doc.roundedRect(badgeX, 13, badgeWidth, badgeHeight, 3.5, 3.5, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(107, 66, 15);
  doc.text(badgeTitle, badgeX + badgeWidth / 2, 17.5, { align: "center" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(255, 255, 255);
  doc.text(`No: ${bill.orderNo}`, pageWidth - margin - 5, 24, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7);
  doc.setTextColor(226, 232, 240);
  doc.text(`Date: ${bill.date}`, pageWidth - margin - 5, 28, { align: "right" });

  // 2. Customer Info Card
  const customerY = 41;
  doc.setFillColor(255, 251, 245); // Luxury warm card #fffbf5
  doc.setDrawColor(235, 220, 201); // Gold-tinted border #ebdcc9
  doc.setLineWidth(0.4);
  doc.roundedRect(margin, customerY, contentWidth, 18, 2.5, 2.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(140, 98, 29);
  doc.text("CUSTOMER NAME", margin + 5, customerY + 5.5);
  doc.text("CONTACT NUMBER", pageWidth - margin - 5, customerY + 5.5, { align: "right" });

  doc.setFont("helvetica", "bold");
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text(bill.customerName || "-", margin + 5, customerY + 11);
  doc.text(bill.phone || "-", pageWidth - margin - 5, customerY + 11, { align: "right" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  const infoParts: string[] = [];
  if (bill.deliveryDate) infoParts.push(`Delivery: ${bill.deliveryDate}`);
  if (bill.details) infoParts.push(`Details: ${bill.details}`);
  if (infoParts.length > 0) {
    doc.text(infoParts.join("  |  "), margin + 5, customerY + 15.5);
  }
  if (bill.whatsappNo && bill.whatsappNo !== bill.phone) {
    doc.text(`WhatsApp: ${bill.whatsappNo}`, pageWidth - margin - 5, customerY + 15.5, { align: "right" });
  }

  // 3. Products Table (Navy Header - Image 2)
  const productRows = bill.products.map((p) => {
    return [
      p.productName,
      p.size || "-",
      p.quality,
      `${p.weight} g`,
      `${p.labourCost || 0}%`,
      `${Number(p.totalGold).toFixed(3)} g`,
      `Rs. ${p.rate.toLocaleString("en-IN")}`,
      p.designImage ? "Photo on File" : "-",
      `Rs. ${p.amount.toLocaleString("en-IN")}`,
    ];
  });

  autoTable(doc, {
    startY: 62,
    head: [["Item Description", "Size", "Quality", "Weight", "Labour (%)", "Total Gold", "Rate", "Design", "Amount"]],
    body: productRows,
    theme: "grid",
    headStyles: {
      fillColor: [7, 25, 43], // Royal Deep Navy #07192b
      textColor: [255, 255, 255],
      fontStyle: "bold",
      fontSize: 8,
      halign: "left",
      cellPadding: 2.5,
      lineWidth: 0.2,
      lineColor: [223, 167, 66],
    },
    bodyStyles: {
      fontSize: 8,
      textColor: [15, 23, 42],
      cellPadding: 2.2,
      lineColor: [235, 220, 201],
    },
    alternateRowStyles: {
      fillColor: [254, 252, 247],
    },
    columnStyles: {
      0: { fontStyle: "bold", cellWidth: 36 },
      1: { halign: "center", cellWidth: 16 },
      2: { halign: "center", cellWidth: 22 },
      3: { halign: "right", cellWidth: 15 },
      4: { halign: "right", cellWidth: 15 },
      5: { halign: "right", fontStyle: "bold", cellWidth: 17 },
      6: { halign: "right", cellWidth: 20 },
      7: { halign: "center", fontStyle: "italic", cellWidth: 19 },
      8: { halign: "right", fontStyle: "bold", cellWidth: 26 },
    },
    margin: { left: margin, right: margin },
  });

  let currentY = (doc as any).lastAutoTable.finalY + 5;

  // 4. Payments Recorded Table (Left Side) & Financial Summary (Right Side)
  const summaryBoxWidth = 78;
  const summaryX = pageWidth - margin - summaryBoxWidth;
  const leftTableWidth = contentWidth - summaryBoxWidth - 6;

  if (bill.payments && bill.payments.length > 0) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    doc.setTextColor(115, 80, 25);
    doc.text("Payments Recorded:", margin, currentY + 3);

    const paymentRows = bill.payments.map((p) => [
      p.date,
      p.paymentType,
      p.notes || "-",
      `Rs. ${p.amount.toLocaleString("en-IN")}`,
    ]);

    autoTable(doc, {
      startY: currentY + 4.5,
      head: [["Date & Time", "Mode", "Notes", "Amount Received"]],
      body: paymentRows,
      theme: "plain",
      headStyles: {
        fillColor: [248, 250, 252],
        textColor: [71, 85, 105],
        fontStyle: "bold",
        fontSize: 7,
        cellPadding: 1.5,
      },
      bodyStyles: {
        fontSize: 7,
        textColor: [30, 41, 59],
        cellPadding: 1.5,
      },
      columnStyles: {
        0: { cellWidth: 32 },
        1: { cellWidth: 16 },
        2: { cellWidth: 28 },
        3: { halign: "right", fontStyle: "bold", cellWidth: 26 },
      },
      margin: { left: margin, right: margin + summaryBoxWidth + 6 },
    });
  }

  // 5. Right Summary Card
  const summaryCardY = currentY;
  doc.setFillColor(255, 251, 245);
  doc.setDrawColor(235, 220, 201);
  doc.setLineWidth(0.4);
  doc.roundedRect(summaryX, summaryCardY, summaryBoxWidth, 38, 2.5, 2.5, "FD");

  let boxTextY = summaryCardY + 5.5;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.text("Total Amount:", summaryX + 4, boxTextY);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(15, 23, 42);
  doc.text(`Rs. ${bill.totalAmount.toLocaleString("en-IN")}`, pageWidth - margin - 4, boxTextY, { align: "right" });

  if (bill.discountAmount > 0) {
    boxTextY += 5;
    doc.setFont("helvetica", "normal");
    doc.setTextColor(5, 150, 105);
    doc.text("Discount (Rs.):", summaryX + 4, boxTextY);
    doc.setFont("helvetica", "bold");
    doc.text(`- Rs. ${bill.discountAmount.toLocaleString("en-IN")}`, pageWidth - margin - 4, boxTextY, { align: "right" });
  }

  boxTextY += 5;
  doc.setFont("helvetica", "normal");
  doc.setTextColor(5, 150, 105);
  doc.text("Total Paid So Far:", summaryX + 4, boxTextY);
  doc.setFont("helvetica", "bold");
  doc.text(`Rs. ${bill.totalPaid.toLocaleString("en-IN")}`, pageWidth - margin - 4, boxTextY, { align: "right" });

  // Remaining Balance Card (Gold highlight)
  boxTextY += 7;
  doc.setFillColor(254, 243, 199); // Soft amber gold #fef3c7
  doc.setDrawColor(251, 191, 36);
  doc.roundedRect(summaryX + 2, boxTextY - 4, summaryBoxWidth - 4, 7.5, 1.5, 1.5, "FD");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(bill.balanceAmount > 0 ? 154 : 16, bill.balanceAmount > 0 ? 52 : 120, bill.balanceAmount > 0 ? 18 : 70);
  doc.text(bill.balanceAmount > 0 ? "Remaining Balance to Pay:" : "Balance:", summaryX + 4, boxTextY + 0.8);
  doc.text(
    bill.balanceAmount > 0 ? `Rs. ${bill.balanceAmount.toLocaleString("en-IN")}` : "Rs. 0 (PAID)",
    pageWidth - margin - 4,
    boxTextY + 0.8,
    { align: "right" }
  );

  // Status Pill
  boxTextY += 7.5;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(7);
  doc.setTextColor(100, 116, 139);
  doc.text("Status:", summaryX + 4, boxTextY);
  doc.text(
    bill.status === "DELIVERED"
      ? "DELIVERED & FULLY PAID"
      : bill.balanceAmount === 0
      ? "READY FOR DELIVERY"
      : "PAYMENT IN PROGRESS",
    pageWidth - margin - 4,
    boxTextY,
    { align: "right" }
  );

  // 6. Terms and Authorized Signatory Footer
  const bottomY = Math.max((doc as any).lastAutoTable?.finalY ? (doc as any).lastAutoTable.finalY + 12 : 0, summaryCardY + 44);

  doc.setDrawColor(235, 220, 201);
  doc.line(margin, bottomY - 2, pageWidth - margin, bottomY - 2);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(115, 80, 25);
  doc.text("Terms & Conditions:", margin, bottomY + 2);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text("• Jewellery items will only be delivered upon 100% payment clearance.", margin, bottomY + 6);
  doc.text("• Hallmark certified purity guaranteed as per government norms.", margin, bottomY + 9.5);

  // Signatory
  doc.setDrawColor(15, 23, 42);
  doc.setLineWidth(0.3);
  doc.line(pageWidth - margin - 45, bottomY + 6.5, pageWidth - margin, bottomY + 6.5);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(7.5);
  doc.setTextColor(15, 23, 42);
  doc.text("For RAGHAV JEWELLERS", pageWidth - margin - 22.5, bottomY + 10, { align: "center" });

  doc.setFont("helvetica", "normal");
  doc.setFontSize(6.5);
  doc.setTextColor(100, 116, 139);
  doc.text("Authorized Signatory", pageWidth - margin - 22.5, bottomY + 13.5, { align: "center" });

  const blob = doc.output("blob");
  const filename = `Raghav_Jewellers_${isFinal ? "Invoice" : "Booking"}_${bill.orderNo}.pdf`;
  return new File([blob], filename, { type: "application/pdf" });
}
