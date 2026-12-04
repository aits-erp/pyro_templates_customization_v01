
// const GST_COPY_FIELDS = [
//     "taxable_value",
//     "gst_hsn_code",
//     "gst_treatment",
//     "igst_rate",
//     "cgst_rate",
//     "sgst_rate",
//     "cess_rate",
//     "cess_non_advol_rate",
//     "igst_amount",
//     "cgst_amount",
//     "sgst_amount",
//     "cess_amount",
//     "cess_non_advol_amount",
//     "custom_service_charges"
// ];


// async function copy_gst_values(frm, cdt, cdn) {

//     if (frm.doc.docstatus !== 0) return;

//     const row = locals[cdt] && locals[cdt][cdn];
//     if (!row) return;

//     let source_doctype;
//     let source_name;

//     if (frm.doctype === "Delivery Note") {

//         source_doctype = "Sales Order Item";
//         source_name = row.so_detail;

//     } else if (frm.doctype === "Sales Invoice") {

//         if (row.dn_detail) {
//             source_doctype = "Delivery Note Item";
//             source_name = row.dn_detail;
//         } else if (row.so_detail) {
//             source_doctype = "Sales Order Item";
//             source_name = row.so_detail;
//         }
//     }

//     if (!source_name) return;

//     const source_key = `${source_doctype}:${source_name}`;

//     if (row.__gst_copy_source === source_key) return;
//     if (row.__gst_copy_pending === source_key) return;

//     row.__gst_copy_pending = source_key;

//     try {

//         const response = await frappe.call({
//             method: "pyro.field_copy.get_item_values",
//             args: {
//                 source_doctype: source_doctype,
//                 source_name: source_name
//             }
//         });

//         const source = response.message;
//         if (!source) return;

//         // Ensure the source link has not changed during the request
//         const current_row = locals[cdt] && locals[cdt][cdn];
//         if (!current_row) return;

//         const current_source =
//             source_doctype === "Delivery Note Item"
//                 ? current_row.dn_detail
//                 : current_row.so_detail;

//         if (current_source !== source_name) return;

//         for (const field of GST_COPY_FIELDS) {

//             if (
//                 source[field] !== undefined &&
//                 source[field] !== null
//             ) {
//                 await frappe.model.set_value(
//                     cdt,
//                     cdn,
//                     field,
//                     source[field]
//                 );
//             }
//         }

//         row.__gst_copy_source = source_key;

//         console.log(
//             "GST values copied:",
//             frm.doctype,
//             row.item_code,
//             source_name
//         );

//         frm.refresh_field("items");

//     } catch (error) {

//         console.error(
//             "GST copying error:",
//             source_doctype,
//             source_name,
//             error
//         );

//     } finally {

//         if (row.__gst_copy_pending === source_key) {
//             delete row.__gst_copy_pending;
//         }
//     }
// }


// // Delivery Note
// frappe.ui.form.on("Delivery Note", {
//     refresh(frm) {
//         (frm.doc.items || []).forEach(row => {
//             copy_gst_values(frm, row.doctype, row.name);
//         });
//     }
// });

// frappe.ui.form.on("Delivery Note Item", {
//     so_detail(frm, cdt, cdn) {
//         copy_gst_values(frm, cdt, cdn);
//     }
// });


// // Sales Invoice
// frappe.ui.form.on("Sales Invoice", {
//     refresh(frm) {
//         (frm.doc.items || []).forEach(row => {
//             copy_gst_values(frm, row.doctype, row.name);
//         });
//     }
// });

// frappe.ui.form.on("Sales Invoice Item", {
//     so_detail(frm, cdt, cdn) {
//         copy_gst_values(frm, cdt, cdn);
//     },

//     dn_detail(frm, cdt, cdn) {
//         copy_gst_values(frm, cdt, cdn);
//     }
// });




const GST_COPY_FIELDS = [
    "taxable_value",
    "gst_hsn_code",
    "gst_treatment",
    "igst_rate",
    "cgst_rate",
    "sgst_rate",
    "cess_rate",
    "cess_non_advol_rate",
    "igst_amount",
    "cgst_amount",
    "sgst_amount",
    "cess_amount",
    "cess_non_advol_amount",
    "custom_service_charges"
];


// Fetch and copy values from source item
async function copy_gst_values(frm, cdt, cdn) {

    if (frm.doc.docstatus !== 0) return;

    const row = locals[cdt] && locals[cdt][cdn];

    if (!row) return;

    let source_doctype = null;
    let source_name = null;

    // DELIVERY NOTE: Sales Order Item
    if (frm.doctype === "Delivery Note") {

        if (row.so_detail) {
            source_doctype = "Sales Order Item";
            source_name = row.so_detail;
        }

    }

    // SALES INVOICE: Delivery Note Item first, then Sales Order Item
    else if (frm.doctype === "Sales Invoice") {

        if (row.dn_detail) {

            source_doctype = "Delivery Note Item";
            source_name = row.dn_detail;

        } else if (row.so_detail) {

            source_doctype = "Sales Order Item";
            source_name = row.so_detail;

        }
    }

    if (!source_name) return;

    const source_key = `${source_doctype}:${source_name}`;

    // Prevent duplicate requests
    if (row.__gst_copy_source === source_key) return;
    if (row.__gst_copy_pending === source_key) return;

    row.__gst_copy_pending = source_key;

    try {

        const response = await frappe.call({
            method: "pyro.field_copy.get_item_values",
            args: {
                source_doctype: source_doctype,
                source_name: source_name
            }
        });

        const source = response.message;

        if (!source) return;

        // Confirm row and source link still exist
        const current_row = locals[cdt] && locals[cdt][cdn];

        if (!current_row) return;

        const current_source =
            source_doctype === "Delivery Note Item"
                ? current_row.dn_detail
                : current_row.so_detail;

        if (current_source !== source_name) return;

        // Copy all 14 fields, including zero values
        for (const field of GST_COPY_FIELDS) {

            if (
                source[field] !== undefined &&
                source[field] !== null
            ) {

                await frappe.model.set_value(
                    cdt,
                    cdn,
                    field,
                    source[field]
                );
            }
        }

        row.__gst_copy_source = source_key;

        console.log(
            "GST values copied successfully:",
            frm.doctype,
            row.item_code,
            source_doctype,
            source_name,
            source
        );

        frm.refresh_field("items");

    } catch (error) {

        console.error(
            "GST field copying failed:",
            frm.doctype,
            row.item_code,
            error
        );

    } finally {

        if (row.__gst_copy_pending === source_key) {
            delete row.__gst_copy_pending;
        }
    }
}


// Monitor rows while source documents are being mapped
function start_gst_copy_monitor(frm) {

    if (frm.__gst_copy_timer) {
        clearInterval(frm.__gst_copy_timer);
    }

    frm.__gst_copy_timer = setInterval(() => {

        if (!frm.doc || frm.doc.docstatus !== 0) {

            clearInterval(frm.__gst_copy_timer);
            frm.__gst_copy_timer = null;

            return;
        }

        (frm.doc.items || []).forEach(row => {

            copy_gst_values(
                frm,
                row.doctype,
                row.name
            );

        });

    }, 700);
}


// ======================================
// DELIVERY NOTE
// ======================================

frappe.ui.form.on("Delivery Note", {

    refresh(frm) {
        start_gst_copy_monitor(frm);
    },

    items_add(frm) {
        start_gst_copy_monitor(frm);
    },

    onload_post_render(frm) {
        start_gst_copy_monitor(frm);
    }
});


frappe.ui.form.on("Delivery Note Item", {

    so_detail(frm, cdt, cdn) {
        copy_gst_values(frm, cdt, cdn);
    }
});


// ======================================
// SALES INVOICE
// ======================================

frappe.ui.form.on("Sales Invoice", {

    refresh(frm) {
        start_gst_copy_monitor(frm);
    },

    items_add(frm) {
        start_gst_copy_monitor(frm);
    },

    onload_post_render(frm) {
        start_gst_copy_monitor(frm);
    }
});


frappe.ui.form.on("Sales Invoice Item", {

    so_detail(frm, cdt, cdn) {
        copy_gst_values(frm, cdt, cdn);
    },

    dn_detail(frm, cdt, cdn) {
        copy_gst_values(frm, cdt, cdn);
    }
});
