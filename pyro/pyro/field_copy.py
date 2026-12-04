
import frappe


FIELDS_TO_COPY = [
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
]


@frappe.whitelist()
def get_item_values(source_doctype, source_name):

    allowed_sources = {
        "Sales Order Item": "Sales Order",
        "Delivery Note Item": "Delivery Note"
    }

    if source_doctype not in allowed_sources:
        frappe.throw("Invalid source DocType")

    if not source_name:
        frappe.throw("Source item is required")

    source = frappe.db.get_value(
        source_doctype,
        source_name,
        ["parent"],
        as_dict=True
    )

    if not source:
        frappe.throw("Source item not found")

    parent_doctype = allowed_sources[source_doctype]

    if not frappe.has_permission(
        parent_doctype,
        "read",
        source.parent
    ):
        frappe.throw("Not permitted to read source document")

    values = frappe.db.get_value(
        source_doctype,
        source_name,
        FIELDS_TO_COPY,
        as_dict=True
    )

    return values or {}
