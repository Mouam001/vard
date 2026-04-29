import { useState } from "react";
import { Button } from "./ui/button";
import { Download, Loader2 } from "lucide-react";
import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

interface ExportPDFProps {
  elementId: string;
  filename?: string;
}

export function ExportPDF({ elementId, filename = "diagnostic-dpe.pdf" }: ExportPDFProps) {
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    setExporting(true);
    try {
      const element = document.getElementById(elementId);
      if (!element) {
        console.error("Element not found:", elementId);
        alert("Impossible de trouver le contenu à exporter.");
        setExporting(false);
        return;
      }

      // Clone the element to avoid modifying the original
      const clone = element.cloneNode(true) as HTMLElement;
      clone.style.position = "absolute";
      clone.style.left = "-9999px";
      clone.style.top = "0";
      clone.style.width = element.offsetWidth + "px";
      document.body.appendChild(clone);

      // Convert oklch colors to rgb for html2canvas compatibility
      const convertOklchToRgb = (elem: HTMLElement) => {
        const computedStyle = window.getComputedStyle(elem);
        
        // List of properties that might contain colors
        const colorProps = ['backgroundColor', 'color', 'borderColor', 'borderTopColor', 'borderRightColor', 'borderBottomColor', 'borderLeftColor'];
        
        colorProps.forEach(prop => {
          const value = computedStyle.getPropertyValue(prop);
          if (value && value.includes('oklch')) {
            // Get the actual computed RGB value
            const tempDiv = document.createElement('div');
            tempDiv.style[prop as any] = value;
            document.body.appendChild(tempDiv);
            const rgbValue = window.getComputedStyle(tempDiv).getPropertyValue(prop);
            document.body.removeChild(tempDiv);
            (elem.style as any)[prop] = rgbValue;
          }
        });
        
        // Process children recursively
        Array.from(elem.children).forEach(child => {
          convertOklchToRgb(child as HTMLElement);
        });
      };

      // Convert all oklch colors to rgb
      convertOklchToRgb(clone);

      // Wait a bit for styles to be applied
      await new Promise(resolve => setTimeout(resolve, 100));

      // Capture the cloned element as canvas
      const canvas = await html2canvas(clone, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
        onclone: (clonedDoc) => {
          // Additional processing if needed
          const clonedElement = clonedDoc.getElementById(elementId);
          if (clonedElement) {
            clonedElement.style.display = 'block';
          }
        }
      });

      // Remove the clone
      document.body.removeChild(clone);

      // Create PDF
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      const imgX = (pdfWidth - imgWidth * ratio) / 2;
      const imgY = 10;

      pdf.addImage(
        imgData,
        "PNG",
        imgX,
        imgY,
        imgWidth * ratio,
        imgHeight * ratio
      );

      // Add footer
      const pageCount = pdf.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        pdf.setPage(i);
        pdf.setFontSize(8);
        pdf.setTextColor(128);
        pdf.text(
          `DPE généré le ${new Date().toLocaleDateString("fr-FR")} - Page ${i}/${pageCount}`,
          pdfWidth / 2,
          pdfHeight - 10,
          { align: "center" }
        );
      }

      pdf.save(filename);
    } catch (error) {
      console.error("Error exporting PDF:", error);
      alert("Erreur lors de l'export PDF. Veuillez réessayer.");
    } finally {
      setExporting(false);
    }
  };

  return (
    <Button
      onClick={handleExport}
      disabled={exporting}
      variant="default"
      className="flex items-center gap-2"
    >
      {exporting ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          Export en cours...
        </>
      ) : (
        <>
          <Download className="w-4 h-4" />
          Exporter en PDF
        </>
      )}
    </Button>
  );
}