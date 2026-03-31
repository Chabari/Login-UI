# Copyright (c) 2024, Geetab Technologies and Contributors
# License: MIT

import frappe
from frappe.www.login import get_context as _get_context

no_cache = True


def get_context(context):
	return _get_context(context)
