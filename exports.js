// Export Module using jsPDF and SheetJS
export const Exporter = {
    generatePODPDF: (pod, master) => {
        try {
            if (!window.jspdf) {
                throw new Error("jsPDF library not loaded. Check internet connection.");
            }
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // --- Header Section ---
            doc.setFontSize(18);
            doc.setFont("helvetica", "bold");
            doc.text("Waleed Mohammad Daif Allah Alsuwat Est.,", 40, 20);

            doc.setFontSize(9);
            doc.setFont("helvetica", "normal");
            doc.text("NJRC Building, 2nd Floor, Office no 5, Near Al Bassam Tower, Street Al", 42, 26);
            doc.text("Amir Mohammad Bin Saud, P.O Box 7431, ZIP Code 32241, Dammam", 42, 30);
            doc.text("Eastern Zone, Kingdom of Saudi Arabia. www.alsuwatlogistics.com", 42, 34);

            // Banner
            doc.setFillColor(40, 0, 0); // Dark brown/burgundy line
            doc.rect(15, 38, 180, 2, 'F');
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text("DELIVERY NOTE", 105, 46, { align: "center" });
            doc.line(15, 48, 195, 48);

            doc.setFontSize(10);
            doc.text(`Shipment No: #${pod.id.slice(-4)}`, 130, 54);

            // --- Field Section ---
            let y = 62;
            doc.setFontSize(9);
            doc.setFont("helvetica", "normal");

            // Row 1
            doc.text("Messer /", 15, y);
            doc.setFont(undefined, "bold");
            doc.text((master.client || "").toUpperCase(), 35, y);
            doc.line(33, y + 1, 195, y + 1);

            y += 8;
            // Row 2
            doc.setFont(undefined, "normal");
            doc.text("Truck No:", 15, y);
            doc.text(pod.truck || "", 40, y);
            doc.line(35, y + 1, 100, y + 1);

            doc.text("Driver Name:", 105, y);
            doc.text(pod.driver || "", 135, y);
            doc.line(130, y + 1, 195, y + 1);

            y += 8;
            // Row 3
            doc.text("Trailer Type:", 15, y);
            doc.text(pod.trailer || "N/A", 40, y);
            doc.line(38, y + 1, 100, y + 1);

            doc.text("ID. No:", 105, y);
            doc.text(pod.driverId || "N/A", 125, y);
            doc.line(120, y + 1, 195, y + 1);

            y += 8;
            // Row 4
            doc.text("Vessel Name:", 15, y);
            doc.text(master.vessel || "N/A", 40, y);
            doc.line(38, y + 1, 100, y + 1);

            doc.text("Bill of Loading:", 105, y);
            doc.text(master.bol || "N/A", 135, y);
            doc.line(132, y + 1, 195, y + 1);

            y += 8;
            // Row 5
            // Ensure strictly date only, even if legacy data has time
            const loadingDate = (pod.date || "").split(',')[0].trim();
            doc.text("Loading Date & Time at Port:", 15, y);
            doc.text(loadingDate, 65, y);
            doc.line(60, y + 1, 100, y + 1);

            doc.text("Departure Date & Time:", 105, y);
            doc.line(145, y + 1, 195, y + 1);

            y += 8;
            // Row 6
            doc.text("Arrival Date at Lay down:", 15, y);
            doc.text(pod.arrivalDate || "", 60, y);
            doc.line(55, y + 1, 100, y + 1);

            doc.text("Reloading Date & Time:", 105, y);
            doc.text(pod.reloadingDate || "", 145, y); // Adjusted alignment
            doc.line(145, y + 1, 195, y + 1);

            // --- Table Section ---
            const tableData = pod.pkgs.map((pkgId, idx) => {
                const pkg = master.pkgs.find(p => p.id === pkgId);
                if (!pkg) return [idx + 1, pkgId, "UNKNOWN", "N/A", "1", "0 KG"];

                return [
                    idx + 1,
                    pkg.id,
                    pkg.type || "",
                    pkg.dims,
                    "1",
                    `${pkg.weight} KG`
                ];
            });

            // Add empty rows if needed to match visual
            while (tableData.length < 6) {
                tableData.push(["", "", "", "", "", ""]);
            }

            if (typeof doc.autoTable !== 'function') {
                throw new Error("jsPDF AutoTable plugin not loaded. Try refreshing or check internet.");
            }

            doc.autoTable({
                head: [['S.no', 'Item No/ Package No', 'Package Type', 'Description / Dimension', 'Qty', 'Weight']],
                body: tableData,
                startY: y + 5,
                theme: 'grid',
                styles: { fontSize: 8, textColor: [0, 0, 0], lineColor: [0, 0, 0] },
                headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], lineWidth: 0.1, fontStyle: 'bold' },
                columnStyles: {
                    0: { cellWidth: 10 },
                    1: { cellWidth: 45 },
                    2: { cellWidth: 25 },
                    3: { cellWidth: 60 },
                    4: { cellWidth: 15 },
                    5: { cellWidth: 25 }
                }
            });

            y = doc.lastAutoTable.finalY + 5;

            // --- Footer Section ---
            doc.setFontSize(8);
            doc.text("Please receive above mentioned items from the driver by signing & stamping this delivery note & please return the", 15, y);
            y += 4;
            doc.text("remaining copies.", 15, y);

            y += 8;
            doc.text("Loading Point:", 15, y);
            doc.setFont(undefined, "bold");
            doc.text(master.loadPoint || "N/A", 40, y);
            doc.line(38, y + 1, 105, y + 1);

            doc.setFont(undefined, "normal");
            doc.text("offloading Point:", 110, y);
            doc.setFont(undefined, "bold");
            doc.text(master.offloadPoint || "N/A", 140, y);
            doc.line(135, y + 1, 195, y + 1);

            y += 8;
            doc.setFont(undefined, "normal");
            doc.text("Date of Arrival at Site:", 15, y);
            doc.line(50, y + 1, 80, y + 1);
            doc.text("Time:", 85, y);
            doc.line(95, y + 1, 110, y + 1);

            doc.text("Date of Departure from Site:", 120, y);
            doc.line(165, y + 1, 185, y + 1);
            doc.text("Time:", 188, y);
            doc.line(198, y + 1, 210, y + 1);

            y += 10;
            // Checkboxes Section (Simplified grid)
            doc.rect(15, y, 90, 40); // Left box
            doc.rect(105, y, 90, 40); // Right box

            doc.text("1   Offloaded by Crane", 20, y + 10);
            doc.rect(75, y + 5, 8, 8); // Checkbox 1

            doc.text("2   Offloaded by jack down operation", 20, y + 25);
            doc.text("    by Hydraulic Trailer", 20, y + 30);
            doc.rect(75, y + 25, 8, 8); // Checkbox 2

            doc.text("4   Number of Beams", 110, y + 10);
            doc.text("    Provided.", 110, y + 15);
            doc.rect(170, y + 5, 8, 8); // Checkbox 4

            y += 50;
            doc.setFont(undefined, "bold");
            doc.text("Above Items Received in Good Condition", 105, y, { align: "center" });

            y += 15;
            doc.setFontSize(7);
            doc.setFont(undefined, "normal");
            doc.text("SHL Supervisor Signature / Date:", 15, y);
            doc.line(65, y + 1, 100, y + 1);

            doc.text("Receiver Name, Signature & Stamp", 110, y);
            doc.line(160, y + 1, 195, y + 1);

            y += 10;
            doc.text("Original: Customer -- Blue: Driver -- Green: Account -- Yellow: File", 15, y);

            doc.save(`Truck_${pod.truck}_POD.pdf`);
        } catch (e) {
            console.error("PDF Generation Critical Failure:", e);
            alert(`Failed to generate PDF. Error: ${e.message}\nCheck legacy data or internet connection.`);
        }
    },

    exportTripListExcel: (pods, master) => {
        const data = pods.map((pod, idx) => {
            const pkgsString = pod.pkgs.join(', ');

            return {
                "SL No": idx + 1,
                "Truck No": pod.truck,
                "Driver Name": pod.driver,
                "Contact No": pod.contact,
                "Trailer Type": pod.trailer || "",
                "Qty": pod.pkgs.length,
                "PKGs No": pkgsString,
                "Loading Location": master.loadPoint || "",
                "Loading Date": pod.date.split(',')[0].trim(), // Strict date only
                "Offloading Location": master.offloadPoint || "",
                "Offloading Date (ETA)": pod.arrivalDate || "", // Using Arrival Date as ETA

                // Extra Columns (Blank or pre-filled)
                "Shipment No": `POD-${pod.id.slice(-4)}`, // Matching POD Shipment No logic
                "BL / Container No": master.bol || "",
                "Route": master.route || "",
                "Coordinator Name": "",
                "Remarks": "",
                "Trip Status": "",
                "Client Notes": ""
            };
        });

        const worksheet = XLSX.utils.json_to_sheet(data);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "Trip List");
        XLSX.writeFile(workbook, `TripList_${master.name}.xlsx`);
    }
};
