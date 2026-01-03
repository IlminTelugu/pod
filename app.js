// Export Module logic embedded directly
const Exporter = {
    generatePODPDF: (pod, master) => {
        console.log('Exporter: Starting PDF Generation...', { podId: pod.id, masterName: master?.name });
        try {
            if (!master) throw new Error("Master data is missing. Cannot generate PDF.");
            if (!window.jspdf) {
                throw new Error("jsPDF library not loaded. Check internet connection.");
            }
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();

            // --- Header Section ---
            doc.setFontSize(18);
            doc.setFont("helvetica", "bold");
            // Adjusted X for better center alignment appearance
            doc.text("Waleed Mohammad Daif Allah Alsuwat Est.,", 40, 20);

            doc.setFontSize(9);
            doc.setFont("helvetica", "normal");
            doc.text("NJRC Building, 2nd Floor, Office no 5, Near Al Bassam Tower, Street Al", 45, 26);
            doc.text("Amir Mohammad Bin Saud, P.O Box 7431, ZIP Code 32241, Dammam", 45, 30);
            doc.text("Eastern Zone, Kingdom of Saudi Arabia. www.alsuwatlogistics.com", 45, 34);

            // Banner (Dark Red/Brown Line)
            doc.setFillColor(139, 0, 0); // Dark Red
            doc.rect(15, 38, 180, 1.5, 'F');
            doc.setFontSize(14);
            doc.setFont("helvetica", "bold");
            doc.text("DELIVERY NOTE", 105, 46, { align: "center" });
            // Double line effect
            doc.setDrawColor(139, 0, 0);
            doc.setLineWidth(0.5);
            doc.line(15, 48, 195, 48);
            doc.setDrawColor(0, 0, 0); // Reset to black

            doc.setFontSize(10);
            doc.text(`Shipment No: #${pod.id.slice(-4)}`, 130, 54);
            // Thick underline for Shipment No
            doc.setLineWidth(0.7);
            doc.line(150, 55, 170, 55);
            doc.setLineWidth(0.1); // Reset

            // --- Field Section ---
            let y = 62;
            doc.setFontSize(9);
            doc.setFont("helvetica", "normal");

            // Row 1: Messer
            doc.text("Messer /", 15, y);
            doc.setFont(undefined, "bold");
            doc.text((master.client || "").toUpperCase(), 35, y);
            doc.line(33, y + 1, 195, y + 1);

            y += 8;
            // Row 2: Truck / Driver
            doc.setFont(undefined, "normal");
            doc.text("Truck No.", 15, y);
            doc.setFont(undefined, "bold");
            doc.text(pod.truck || "", 40, y);
            doc.setFont(undefined, "normal");
            doc.line(35, y + 1, 100, y + 1);

            doc.text("Driver Name:", 105, y);
            doc.setFont(undefined, "bold");
            doc.text(pod.driver || "", 135, y);
            doc.setFont(undefined, "normal");
            doc.line(130, y + 1, 195, y + 1);

            y += 8;
            // Row 3: Trailer / ID
            doc.text("Trailer Type:", 15, y);
            doc.setFont(undefined, "bold");
            doc.text(pod.trailer || "N/A", 40, y);
            doc.setFont(undefined, "normal");
            doc.line(38, y + 1, 100, y + 1);

            doc.text("ID. No:", 105, y);
            doc.setFont(undefined, "bold");
            doc.text(pod.driverId || "N/A", 125, y);
            doc.setFont(undefined, "normal");
            doc.line(120, y + 1, 195, y + 1);

            y += 8;
            // Row 4: Vessel / BOL
            doc.text("Vessel Name:", 15, y);
            doc.setFont(undefined, "bold");
            doc.text(master.vessel || "N/A", 40, y);
            doc.setFont(undefined, "normal");
            doc.line(38, y + 1, 100, y + 1);

            doc.text("Bill of Loading:", 105, y);
            doc.setFont(undefined, "bold");
            doc.text(master.bol || "N/A", 135, y);
            doc.setFont(undefined, "normal");
            doc.line(132, y + 1, 195, y + 1);

            y += 8;
            // Row 5: Loading Date / Departure Date
            const loadingDate = (pod.date || "").split(',')[0].trim();
            doc.text("Loading Date & Time at Port:", 15, y);
            doc.setFont(undefined, "bold");
            doc.text(loadingDate, 65, y);
            doc.setFont(undefined, "normal");
            doc.line(60, y + 1, 100, y + 1);

            doc.text("Departure Date & Time:", 105, y);
            doc.line(145, y + 1, 195, y + 1);

            y += 8;
            // Row 6: Arrival / Reloading
            doc.text("Arrival Date at Lay down:", 15, y);
            doc.setFont(undefined, "bold");
            doc.text(pod.arrivalDate || "", 60, y);
            doc.setFont(undefined, "normal");
            doc.line(55, y + 1, 100, y + 1);

            doc.text("Reloading Date & Time:", 105, y);
            doc.setFont(undefined, "bold");
            doc.text(pod.reloadingDate || "", 145, y);
            doc.setFont(undefined, "normal");
            doc.line(145, y + 1, 195, y + 1);

            // --- Table Section ---
            const tableData = pod.pkgs.map((pkgId, idx) => {
                const pkg = master.pkgs.find(p => p.id === pkgId);
                // Fallback for direct download with dummy master
                const safePkg = pkg || { id: pkgId, type: '', dims: 'N/A', weight: '0' };

                return [
                    idx + 1,
                    safePkg.id,
                    safePkg.type || "",
                    safePkg.dims,
                    "1",
                    `${safePkg.weight} KG`
                ];
            });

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
                styles: { fontSize: 8, textColor: [0, 0, 0], lineColor: [0, 0, 0], minCellHeight: 8, valign: 'middle' },
                headStyles: { fillColor: [255, 255, 255], textColor: [0, 0, 0], lineWidth: 0.1, fontStyle: 'bold' },
                columnStyles: {
                    0: { cellWidth: 10, halign: 'center' },
                    1: { cellWidth: 45 },
                    2: { cellWidth: 25 },
                    3: { cellWidth: 60, halign: 'center' },
                    4: { cellWidth: 15, halign: 'center' },
                    5: { cellWidth: 25, halign: 'center' } // Weight centered
                }
            });

            y = doc.lastAutoTable.finalY + 5;

            // --- Footer Section ---
            doc.setFontSize(8);
            doc.text("Please receive above mentioned items from the driver by signing & stamping this delivery note & please return the", 15, y);
            y += 4;
            doc.text("remaining copies.", 15, y);

            y += 8;
            // Footer Row 1: Loading / Offloading Points
            doc.text("Loading Point:", 15, y);
            doc.setFont(undefined, "bold");
            doc.text(master.loadPoint || "N/A", 40, y);
            doc.setFont(undefined, "normal");
            doc.line(38, y + 1, 105, y + 1);

            doc.text("offloading Point:", 110, y);
            doc.setFont(undefined, "bold");
            doc.text(master.offloadPoint || "N/A", 140, y);
            doc.setFont(undefined, "normal");
            doc.line(135, y + 1, 195, y + 1);

            y += 8;
            // Footer Row 2: Arrival / Departure at Site with Times
            doc.text("Date of Arrival at Site:", 15, y);
            doc.line(45, y + 1, 75, y + 1);
            doc.text("Time:", 80, y);
            doc.line(90, y + 1, 105, y + 1);

            doc.text("Date of Departure from Site:", 110, y);
            doc.line(145, y + 1, 175, y + 1);
            doc.text("Time:", 180, y);
            doc.line(188, y + 1, 195, y + 1);

            y += 8;
            // --- The 6-Item Checklist Grid ---
            const gridH = 40;
            const gridW = 90;
            const col1X = 15;
            const col2X = 105;

            // Draw Main Boxes
            doc.setLineWidth(0.2);
            doc.rect(col1X, y, gridW, gridH); // Left Big Box
            doc.rect(col2X, y, gridW, gridH); // Right Big Box

            // Internal Horizontal Lines (Row Separators)
            const rowH = gridH / 3;
            doc.line(col1X, y + rowH, col1X + gridW, y + rowH);
            doc.line(col1X, y + (rowH * 2), col1X + gridW, y + (rowH * 2));
            doc.line(col2X, y + rowH, col2X + gridW, y + rowH);
            doc.line(col2X, y + (rowH * 2), col2X + gridW, y + (rowH * 2));

            // Internal Vertical Lines (Separating Text and Input Boxes)
            // Left Column: Text area | pair of boxes
            doc.line(col1X + 65, y, col1X + 65, y + gridH);
            // Right Column: Text area | pair of boxes
            doc.line(col2X + 65, y, col2X + 65, y + gridH);

            doc.setFontSize(8);

            // Item 1: Crane
            doc.text("1    Offloaded by Crane", col1X + 2, y + 5);
            doc.rect(col1X + 68, y + 2, 8, 9); // Box 1
            doc.rect(col1X + 79, y + 2, 8, 9); // Box 2

            // Item 2: Hydraulic
            doc.text("2    Offloaded by jack down operation", col1X + 2, y + rowH + 4);
            doc.text("      by Hydraulic Trailer", col1X + 2, y + rowH + 8);
            doc.rect(col1X + 68, y + rowH + 2, 8, 9);
            doc.rect(col1X + 79, y + rowH + 2, 8, 9);

            // Item 3: Stools
            doc.text("3    Number of Stools Provided", col1X + 2, y + (rowH * 2) + 6);
            doc.rect(col1X + 68, y + (rowH * 2) + 2, 8, 9);
            doc.rect(col1X + 79, y + (rowH * 2) + 2, 8, 9);

            // Item 4: Beams
            doc.text("4    Number of Beams", col2X + 2, y + 4);
            doc.text("      Provided.", col2X + 2, y + 8);
            doc.rect(col2X + 68, y + 2, 8, 9);
            doc.rect(col2X + 79, y + 2, 8, 9);

            // Item 5: Plates
            doc.text("5    Number of Steel", col2X + 2, y + rowH + 4);
            doc.text("      Plates Provided", col2X + 2, y + rowH + 8);
            doc.rect(col2X + 68, y + rowH + 2, 8, 9);
            doc.rect(col2X + 79, y + rowH + 2, 8, 9);

            // Item 6: Others
            doc.text("6    Others", col2X + 2, y + (rowH * 2) + 6);
            doc.rect(col2X + 68, y + (rowH * 2) + 2, 8, 9);
            doc.rect(col2X + 79, y + (rowH * 2) + 2, 8, 9);

            y += gridH + 5;

            // Centered Text
            doc.setFont(undefined, "bold");
            doc.text("Above Items Received in Good Condition", 105, y, { align: "center" });

            y += 12;
            // Signatures
            doc.setFontSize(8);
            doc.setFont(undefined, "bold");
            doc.text("SHL Supervisor Signature / Date:", 15, y);
            doc.line(60, y, 100, y); // Signature Line

            doc.text("Receiver Name, Signature & Stamp_", 105, y); // Adjusted label
            doc.line(155, y, 195, y); // Signature Line

            y += 8;
            doc.setFont(undefined, "normal");
            doc.setFontSize(7);
            doc.text("Original: Customer – Blue: Driver – Green: Account – Yellow: File", 15, y);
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
                "Loading Date": (pod.date || "").split(',')[0].trim(),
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

// Toast Utility
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = `
        <i data-lucide="${type === 'success' ? 'check-circle' : 'info'}"></i>
        <span>${message}</span>
    `;
    container.appendChild(toast);
    if (window.lucide) lucide.createIcons();

    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(-20px)';
        toast.style.transition = 'all 0.3s ease';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Main App State
const state = {
    currentView: 'gate',
    activeMaster: null,
    pods: [],
    masters: []
};

// Persistence Wrapper
const DB = {
    saveMaster: (master) => {
        state.activeMaster = master;
        localStorage.setItem('activeMaster', JSON.stringify(master));
    },
    loadMaster: () => {
        const saved = localStorage.getItem('activeMaster');
        return saved ? JSON.parse(saved) : null;
    },
    loadPods: () => {
        const saved = localStorage.getItem('pods');
        state.pods = saved ? JSON.parse(saved) : [];
        return state.pods;
    },
    archiveMaster: () => {
        if (state.activeMaster) {
            state.activeMaster.status = 'archived';
            state.masters.push(state.activeMaster);
            localStorage.setItem('mastersHistory', JSON.stringify(state.masters));
            localStorage.removeItem('activeMaster');
            localStorage.removeItem('pods');
            state.activeMaster = null;
            state.pods = [];
        }
    },
    savePOD: (pod) => {
        state.pods.push(pod);
        localStorage.setItem('pods', JSON.stringify(state.pods));
        if (state.activeMaster) {
            pod.pkgs.forEach(pkgId => {
                const pkg = state.activeMaster.pkgs.find(p => p.id === pkgId);
                if (pkg) pkg.loaded = true;
            });
            DB.saveMaster(state.activeMaster);
        }
    }
};

// View Management
const views = {
    render: (viewName) => {
        state.currentView = viewName;
        const target = document.getElementById('view-target');
        const template = document.getElementById(`tpl-${viewName}`);
        if (!template) {
            console.error(`Template tpl-${viewName} not found`);
            target.innerHTML = `<div style="color:var(--error); padding:20px;">Error: View ${viewName} template not found</div>`;
            return;
        }

        target.innerHTML = '';
        target.appendChild(template.content.cloneNode(true));

        if (window.lucide) {
            lucide.createIcons();
        }

        if (viewName === 'gate') setupGateListeners();
        if (viewName === 'master-create') setupMasterCreateListeners();
        if (viewName === 'dashboard') setupDashboardListeners();
        if (viewName === 'pod-create') setupPODCreateListeners();
        if (viewName === 'pod-list') setupPODHistoryListeners();
        if (viewName === 'trip-list') setupTripListListeners();

        const nav = document.getElementById('bottom-nav');
        nav.style.display = (viewName === 'gate' || viewName === 'master-create') ? 'none' : 'flex';

        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.toggle('active', item.dataset.view === viewName);
        });
    }
};

// --- View Listeners ---

function setupGateListeners() {
    const active = DB.loadMaster();
    const infoBox = document.getElementById('active-master-info');
    const noBox = document.getElementById('no-master-info');
    const warning = document.getElementById('warning-box');

    if (active) {
        state.activeMaster = active;
        infoBox.style.display = 'block';
        noBox.style.display = 'none';
        document.getElementById('current-master-name').textContent = active.name;

        document.getElementById('btn-continue').onclick = () => views.render('dashboard');

        const oldNew = infoBox.querySelector('.btn-new-temp');
        if (oldNew) oldNew.remove();

        const btnNew = document.createElement('button');
        btnNew.className = 'btn btn-outline btn-large btn-new-temp';
        btnNew.style.marginTop = '15px';
        btnNew.textContent = '+ Create New Breakbulk';
        btnNew.onclick = () => {
            warning.style.display = 'block';
            btnNew.textContent = 'Confirm: Close Current & Create New';
            btnNew.classList.replace('btn-outline', 'btn-primary');
            btnNew.style.background = 'var(--error)';
            btnNew.onclick = () => {
                DB.archiveMaster();
                views.render('master-create');
            };
        };
        infoBox.appendChild(btnNew);

    } else {
        infoBox.style.display = 'none';
        noBox.style.display = 'block';
        document.getElementById('btn-create-initial').onclick = () => views.render('master-create');
    }
}

function setupMasterCreateListeners() {
    document.getElementById('btn-back-to-gate').onclick = () => views.render('gate');

    document.getElementById('btn-save-master').onclick = () => {
        const name = document.getElementById('m-name').value;
        const client = document.getElementById('m-client').value;
        const route = document.getElementById('m-route').value;
        const rawPkgs = document.getElementById('pkg-input').value;
        const vessel = document.getElementById('m-vessel').value;
        const bol = document.getElementById('m-bol').value;
        const loadPoint = document.getElementById('m-loadpoint').value;
        const offloadPoint = document.getElementById('m-offloadpoint').value;

        if (!name || !client || !rawPkgs) {
            alert('Name, Client and PKGs are required.');
            return;
        }

        const pkgs = rawPkgs.split('\n').filter(l => l.trim()).map((line, idx) => {
            const parts = line.split(',').map(p => p.trim());
            return {
                id: parts[0] || `PKG-${idx + 1}`,
                weight: parts[1] || '0',
                dims: parts[2] || 'N/A',
                type: parts[3] || '', // Package Type from company form
                loaded: false
            };
        });

        const newMaster = {
            id: Date.now().toString(),
            name,
            client,
            route,
            vessel,
            bol,
            loadPoint,
            offloadPoint,
            pkgs,
            status: 'active'
        };

        DB.saveMaster(newMaster);
        views.render('dashboard');
    };
}

function setupDashboardListeners() {
    const master = state.activeMaster || DB.loadMaster();
    if (!master) { views.render('gate'); return; }

    document.getElementById('dash-master-name').textContent = master.name;
    document.getElementById('dash-client-name').textContent = master.client || 'General Client';

    const total = master.pkgs.length;
    const loaded = master.pkgs.filter(p => p.loaded).length;
    const left = total - loaded;

    document.getElementById('count-total').textContent = total;
    document.getElementById('count-loaded').textContent = loaded;
    document.getElementById('count-left').textContent = left;

    document.getElementById('btn-new-pod-dash').onclick = () => views.render('pod-create');
    document.getElementById('btn-view-trips-dash').onclick = () => views.render('trip-list');
}

function setupPODCreateListeners() {
    const master = state.activeMaster;
    const availableContainer = document.getElementById('available-pkgs');
    const selectedList = new Set();

    function renderAvailable() {
        availableContainer.innerHTML = '';
        master.pkgs.forEach(pkg => {
            if (pkg.loaded) return;

            const div = document.createElement('div');
            div.className = `pkg-item ${selectedList.has(pkg.id) ? 'selected' : ''}`;
            div.innerHTML = `<strong>${pkg.id}</strong><br><small>${pkg.weight}kg</small>`;
            div.onclick = () => {
                if (selectedList.has(pkg.id)) selectedList.delete(pkg.id);
                else selectedList.add(pkg.id);
                renderAvailable();
                renderSelectedTable();
            };
            availableContainer.appendChild(div);
        });
    }

    function renderSelectedTable() {
        const tbody = document.getElementById('pod-table-body');
        tbody.innerHTML = '';
        selectedList.forEach(pkgId => {
            const pkg = master.pkgs.find(p => p.id === pkgId);
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td style="padding: 10px 0;">${pkg.id}</td>
                <td>${pkg.weight}</td>
                <td><button class="btn btn-outline btn-sm" style="padding: 4px 8px; color: var(--error);">X</button></td>
            `;
            tr.querySelector('button').onclick = () => {
                selectedList.delete(pkgId);
                renderAvailable();
                renderSelectedTable();
            };
            tbody.appendChild(tr);
        });
    }

    renderAvailable();

    const genBtn = document.getElementById('btn-generate-pod');
    genBtn.onclick = () => {
        const truck = document.getElementById('p-truck').value;
        const driver = document.getElementById('p-driver').value;

        const trailer = document.getElementById('p-trailer').value;
        const driverId = document.getElementById('p-driverid').value;
        const arrivalDate = document.getElementById('p-arrival-date').value;
        const reloadingDate = document.getElementById('p-reloading-date').value;

        if (!truck || !driver || selectedList.size === 0) {
            showToast('Fill mandatory fields and select PKGs', 'error');
            return;
        }

        // Visual Feedback
        const originalText = genBtn.innerHTML;
        genBtn.disabled = true;
        genBtn.innerHTML = `<div class="spinner"></div> Generating POD...`;

        setTimeout(() => {
            const newPod = {
                id: Date.now().toString(),
                truck,
                driver,
                contact: document.getElementById('p-contact').value,
                trailer,
                driverId,
                arrivalDate,
                reloadingDate,
                pkgs: Array.from(selectedList),
                date: new Date().toLocaleDateString() // Date only as requested
            };

            DB.savePOD(newPod);
            Exporter.generatePODPDF(newPod, state.activeMaster);

            showToast('POD Successfully Generated', 'success');

            setTimeout(() => {
                views.render('dashboard');
            }, 500);
        }, 800);
    };
}

// Global Download Handler (Method 3: Direct Access)
window.downloadPOD = function (podId) {
    console.log('Global Download triggered for:', podId);

    // 1. Load POD
    const pods = DB.loadPods();
    const pod = pods.find(p => p.id === podId);
    if (!pod) {
        alert('Error: POD record not found.');
        return;
    }

    // 2. Load Master (Force Reload)
    let master = state.activeMaster;
    if (!master) {
        master = DB.loadMaster();
        state.activeMaster = master; // Sync state
    }

    // 3. Fallback for Archived/Missing Master
    if (!master) {
        // If really no master exists, create a dummy one from POD data to allow download
        console.warn('No active master found. Creating temporary master from POD data.');
        master = {
            name: "Unknown Client",
            client: "Unknown Client",
            loadPoint: pod.truck || "Unknown",
            offloadPoint: "Unknown",
            route: "One Time",
            pkgs: [] // POD has its own PKG data usually
        };
    }

    try {
        console.log('Attempting PDF Gen with:', pod, master);
        Exporter.generatePODPDF(pod, master);
    } catch (e) {
        console.error('PDF Gen Failed:', e);
        alert('PDF Error: ' + e.message);
    }
};

function setupPODHistoryListeners() {
    const pods = DB.loadPods();
    const container = document.getElementById('pod-history-container');
    const noMsg = document.getElementById('no-pods-msg');

    if (pods.length === 0) {
        noMsg.style.display = 'block';
        return;
    }

    pods.forEach(pod => {
        const card = document.createElement('div');
        card.className = 'card animate-in';
        card.innerHTML = `
            <div style="display: flex; justify-content: space-between; align-items: flex-start;">
                <div>
                    <strong>Truck: ${pod.truck}</strong>
                    <p style="font-size: 0.8rem; color: var(--text-dim);">${pod.date}</p>
                    <p style="margin-top: 5px;">PKGs: ${pod.pkgs.length}</p>
                </div>
                <button class="btn btn-outline btn-sm" onclick="event.stopPropagation(); window.downloadPOD('${pod.id}')">
                    <i data-lucide="download"></i> PDF
                </button>
            </div>
        `;
        container.prepend(card);
    });
    if (window.lucide) lucide.createIcons();
}

function setupTripListListeners() {
    const pods = DB.loadPods();
    const tbody = document.getElementById('trip-table-body');

    pods.forEach(pod => {
        const tr = document.createElement('tr');
        tr.style.borderBottom = '1px solid var(--border)';
        tr.innerHTML = `
            <td style="padding: 12px 10px;"><strong>${pod.truck}</strong></td>
            <td>${pod.driver}</td>
            <td style="font-size: 0.7rem; color: var(--text-dim);">${pod.pkgs.join(', ')}</td>
            <td style="text-align: right; color: var(--text-dim);">${pod.date.split(',')[0]}</td>
        `;
        tbody.prepend(tr);
    });

    document.getElementById('btn-export-excel').onclick = () => {
        if (pods.length === 0) { alert('No data to export'); return; }
        Exporter.exportTripListExcel(pods, state.activeMaster);
    };
}

// Init helper
function init() {
    console.log('Logistics PRO: Initializing...');
    try {
        const existing = DB.loadMaster();
        DB.loadPods();
        views.render('gate');
        console.log('Logistics PRO: Initialized successfully');
    } catch (e) {
        console.error('Logistics PRO: Init failed', e);
        document.body.innerHTML = `<div style="color:white; padding:20px;"><h1>Init Error</h1><p>${e.message}</p></div>`;
    }
}

// Global Nav Listeners
document.querySelectorAll('.nav-item').forEach(item => {
    item.onclick = (e) => {
        e.preventDefault();
        views.render(item.dataset.view);
    };
});

if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
