// Login UI - Modern Login JavaScript
// Fully compatible with Frappe login backend

window.disable_signup = {{ disable_signup and "true" or "false" }};
window.show_footer_on_login = {{ show_footer_on_login and "true" or "false" }};

window.login = {};
window.verify = {};

// ============ Section Management ============
login.showSection = function(sectionClass) {
	document.querySelectorAll('.login-ui-section').forEach(function(el) {
		el.classList.remove('active');
	});
	var target = document.querySelector('.login-ui-section.' + sectionClass);
	if (target) {
		target.classList.add('active');
		var firstInput = target.querySelector('input');
		if (firstInput) setTimeout(function() { firstInput.focus(); }, 100);
	}
	// reset status
	var statusEl = document.getElementById('login-status');
	if (statusEl) statusEl.style.display = 'none';
};

// ============ Route Handling ============
login.route = function() {
	var route = window.location.hash.slice(1) || 'login';
	route = route.replaceAll('-', '_');
	if (login[route]) {
		login[route]();
	}
};

login.reset_sections = function(hide) {
	if (hide || hide === undefined) {
		document.querySelectorAll('.login-ui-section').forEach(function(el) {
			el.classList.remove('active');
		});
	}
};

login.login = function() {
	login.showSection('for-login');
};

login.email = function() {
	login.showSection('for-email-login');
};

login.steptwo = function() {
	login.showSection('for-login');
	var el = document.getElementById('login_email');
	if (el) el.focus();
};

login.forgot = function() {
	login.showSection('for-forgot');
	var loginEmail = document.getElementById('login_email');
	var forgotEmail = document.getElementById('forgot_email');
	if (loginEmail && forgotEmail && loginEmail.value) {
		forgotEmail.value = loginEmail.value;
	}
};

login.login_with_email_link = function() {
	login.showSection('for-login-with-email-link');
	var loginEmail = document.getElementById('login_email');
	var linkEmail = document.getElementById('login_with_email_link_email');
	if (loginEmail && linkEmail && loginEmail.value) {
		linkEmail.value = loginEmail.value;
	}
};

login.signup = function() {
	login.showSection('for-signup');
};

// ============ Event Binding ============
login.bind_events = function() {
	window.addEventListener('hashchange', function() {
		login.route();
	});

	// Explicit click handlers for all in-page hash links
	// This ensures navigation works even if hashchange is intercepted
	document.querySelectorAll('.login-ui-wrapper a[href^="#"]').forEach(function(link) {
		link.addEventListener('click', function(e) {
			e.preventDefault();
			var hash = this.getAttribute('href');
			if (hash && hash.length > 1) {
				window.location.hash = hash;
				login.route();
			}
		});
	});

	// Main login form
	document.querySelectorAll('.form-login').forEach(function(form) {
		form.addEventListener('submit', function(event) {
			event.preventDefault();
			var args = {};
			args.cmd = "login";
			args.usr = (document.getElementById('login_email').value || '').trim();
			args.pwd = document.getElementById('login_password').value;
			if (!args.usr || !args.pwd) {
				login.set_status("{{ _('Both login and password required') | striptags | e }}", 'red');
				return false;
			}
			login.call(args, null, "/login");
			return false;
		});
	});

	// Signup form
	var signupForm = document.querySelector('.form-signup');
	if (signupForm) {
		signupForm.addEventListener('submit', function(event) {
			event.preventDefault();
			var args = {};
			args.cmd = "frappe.core.doctype.user.user.sign_up";
			args.email = (document.getElementById('signup_email').value || '').trim();
			args.redirect_to = frappe.utils.sanitise_redirect(frappe.utils.get_url_arg("redirect-to"));
			args.full_name = frappe.utils.xss_sanitise((document.getElementById('signup_fullname').value || '').trim());
			if (!args.email || !validate_email(args.email) || !args.full_name) {
				login.set_status({{ _("Valid email and name required") | tojson }}, 'red');
				return false;
			}
			login.call(args);
			return false;
		});
	}

	// Forgot password form
	var forgotForm = document.querySelector('.form-forgot');
	if (forgotForm) {
		forgotForm.addEventListener('submit', function(event) {
			event.preventDefault();
			var args = {};
			args.cmd = "frappe.core.doctype.user.user.reset_password";
			args.user = (document.getElementById('forgot_email').value || '').trim();
			if (!args.user) {
				login.set_status({{ _("Valid Login id required.") | tojson }}, 'red');
				return false;
			}
			login.call(args);
			return false;
		});
	}

	// Email link login form
	var emailLinkForm = document.querySelector('.form-login-with-email-link');
	if (emailLinkForm) {
		emailLinkForm.addEventListener('submit', function(event) {
			event.preventDefault();
			var args = {};
			args.cmd = "frappe.www.login.send_login_link";
			args.email = (document.getElementById('login_with_email_link_email').value || '').trim();
			if (!args.email) {
				login.set_status({{ _("Valid Login id required.") | tojson }}, 'red');
				return false;
			}
			login.call(args).then(function() {
				login.set_status({{ _("Login link sent to your email") | tojson }}, 'green');
				document.getElementById('login_with_email_link_email').value = '';
			}).catch(function() {
				login.set_status({{ _("Send login link") | tojson }}, 'blue');
			});
			return false;
		});
	}

	// Toggle password visibility
	document.querySelectorAll('.toggle-password').forEach(function(btn) {
		btn.addEventListener('click', function() {
			var targetSelector = this.getAttribute('toggle');
			var input = document.querySelector(targetSelector);
			if (input) {
				if (input.type === 'password') {
					input.type = 'text';
					this.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';
				} else {
					input.type = 'password';
					this.innerHTML = '<svg class="eye-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>';
				}
			}
		});
	});

	// LDAP login
	{% if ldap_settings and ldap_settings.enabled %}
	var ldapBtn = document.querySelector('.btn-ldap-login');
	if (ldapBtn) {
		ldapBtn.addEventListener('click', function() {
			var args = {};
			args.cmd = "{{ ldap_settings.method }}";
			args.usr = (document.getElementById('login_email').value || '').trim();
			args.pwd = document.getElementById('login_password').value;
			if (!args.usr || !args.pwd) {
				login.set_status({{ _("Both login and password required") | tojson }}, 'red');
				return false;
			}
			login.call(args);
			return false;
		});
	}
	{% endif %}
};

// ============ API Call ============
login.call = function(args, callback, url) {
	url = url || "/";
	login.set_loading(true);

	return frappe.call({
		type: "POST",
		url: url,
		args: args,
		callback: callback,
		freeze: false,
		statusCode: login.login_handlers
	}).always(function() {
		login.set_loading(false);
	});
};

login.set_loading = function(loading) {
	var btns = document.querySelectorAll('.login-ui-section.active .btn-login-modern');
	btns.forEach(function(btn) {
		if (loading) {
			btn.classList.add('loading');
			btn.disabled = true;
		} else {
			btn.classList.remove('loading');
			btn.disabled = false;
		}
	});
};

// ============ Status Messages ============
login.set_status = function(message, color) {
	var statusEl = document.getElementById('login-status');
	if (statusEl) {
		var statusText = statusEl.querySelector('.status-text');
		statusText.textContent = message;
		statusEl.className = 'login-status-message';
		if (color === 'red') {
			statusEl.classList.add('status-error');
		} else if (color === 'green') {
			statusEl.classList.add('status-success');
		} else {
			statusEl.classList.add('status-info');
		}
		statusEl.style.display = 'block';
	}
};

login.set_invalid = function(message) {
	var activeForm = document.querySelector('.login-ui-section.active .login-ui-form');
	if (activeForm) {
		activeForm.classList.add('invalid-login');
		setTimeout(function() {
			activeForm.classList.remove('invalid-login');
		}, 500);
	}
	login.set_status(message, 'red');
	var pwdField = document.getElementById('login_password');
	if (pwdField) pwdField.focus();
};

// ============ Login Response Handlers ============
login.login_handlers = (function() {
	var get_error_handler = function(default_message) {
		return function(xhr, data) {
			if (xhr.responseJSON) {
				data = xhr.responseJSON;
			}
			var message = default_message;
			if (data._server_messages) {
				message = ($.map(JSON.parse(data._server_messages || '[]'), function(v) {
					try { return JSON.parse(v).message; }
					catch(e) { return v; }
				}) || []).join('<br>') || default_message;
			}
			if (message === default_message) {
				login.set_invalid(message);
			} else {
				login.set_status(message, 'red');
			}
		};
	};

	var login_handlers = {
		200: function(data) {
			if (data.message == 'Logged In') {
				login.set_status({{ _("Success") | tojson }}, 'green');
				document.body.innerHTML = `{% include "templates/includes/splash_screen.html" %}`;
				window.location.href = frappe.utils.sanitise_redirect(frappe.utils.get_url_arg("redirect-to")) || data.home_page;
			} else if (data.message == 'Password Reset') {
				window.location.href = frappe.utils.sanitise_redirect(data.redirect_to);
			} else if (data.message == "No App") {
				login.set_status({{ _("Success") | tojson }}, 'green');
				if (localStorage) {
					var last_visited = localStorage.getItem("last_visited")
						|| frappe.utils.sanitise_redirect(frappe.utils.get_url_arg("redirect-to"));
					localStorage.removeItem("last_visited");
				}
				if (data.redirect_to) {
					window.location.href = frappe.utils.sanitise_redirect(data.redirect_to);
				}
				if (last_visited && last_visited != "/login") {
					window.location.href = last_visited;
				} else {
					window.location.href = data.home_page;
				}
			} else if (window.location.hash === '#forgot') {
				if (data.message === 'not found') {
					login.set_status({{ _("Not a valid user") | tojson }}, 'red');
				} else if (data.message == 'not allowed') {
					login.set_status({{ _("Not Allowed") | tojson }}, 'red');
				} else if (data.message == 'disabled') {
					login.set_status({{ _("Not Allowed: Disabled User") | tojson }}, 'red');
				} else {
					login.set_status({{ _("Instructions Emailed") | tojson }}, 'green');
				}
			} else if (window.location.hash === '#signup') {
				if (cint(data.message[0]) == 0) {
					login.set_status(data.message[1], 'red');
				} else {
					login.set_status({{ _("Success") | tojson }}, 'green');
					frappe.msgprint(data.message[1]);
				}
			}

			// OTP verification
			if (data.verification && data.message != 'Logged In') {
				login.set_status({{ _("Success") | tojson }}, 'green');
				document.cookie = "tmp_id=" + data.tmp_id;

				if (data.verification.method == 'OTP App') {
					continue_otp_app(data.verification.setup, data.verification.qrcode);
				} else if (data.verification.method == 'SMS') {
					continue_sms(data.verification.setup, data.verification.prompt);
				} else if (data.verification.method == 'Email') {
					continue_email(data.verification.setup, data.verification.prompt);
				}
			}
		},
		401: get_error_handler({{ _("Invalid Login. Try again.") | tojson }}),
		417: get_error_handler({{ _("Oops! Something went wrong.") | tojson }}),
		404: get_error_handler({{ _("User does not exist.") | tojson }}),
		500: get_error_handler({{ _("Something went wrong.") | tojson }})
	};

	return login_handlers;
})();

// ============ OTP / Two Factor ============
var verify_token = function(event) {
	document.querySelectorAll('.form-verify').forEach(function(form) {
		form.addEventListener('submit', function(eventx) {
			eventx.preventDefault();
			var args = {};
			args.cmd = "login";
			args.otp = document.getElementById('login_token').value;
			args.tmp_id = frappe.get_cookie('tmp_id');
			if (!args.otp) {
				frappe.msgprint("{{ _('Login token required') | striptags | e }}");
				return false;
			}
			login.call(args);
			return false;
		});
	});
};

var request_otp = function(r) {
	var activeSection = document.querySelector('.login-ui-section.active');
	if (!activeSection) return;

	activeSection.innerHTML = '<div id="twofactor_div">' +
		'<form class="form-verify">' +
		'<div class="section-header">' +
		'<div class="section-icon"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg></div>' +
		'<h2>{{ _("Verification") | e }}</h2>' +
		'</div>' +
		'<div id="otp_div"></div>' +
		'<div class="form-group-modern"><div class="input-wrapper">' +
		'<input type="text" id="login_token" autocomplete="off" class="input-modern" placeholder=" " required="">' +
		'<label for="login_token" class="label-modern" style="left:1rem;">{{ _("Verification Code") | e }}</label>' +
		'</div></div>' +
		'<div class="form-actions">' +
		'<button class="btn-login-modern btn-primary-modern" id="verify_token" type="submit">' +
		'<span class="btn-text">{{ _("Verify") | e }}</span>' +
		'<span class="btn-loader"><svg class="spinner" width="20" height="20" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" fill="none" stroke-dasharray="30 70" stroke-linecap="round"/></svg></span>' +
		'</button>' +
		'</div>' +
		'</form>' +
		'</div>';

	verify_token();
	var tokenInput = document.getElementById('login_token');
	if (tokenInput) tokenInput.focus();
};

var continue_otp_app = function(setup, qrcode) {
	request_otp();
	var otpDiv = document.getElementById('otp_div');
	if (!otpDiv) return;

	if (setup) {
		otpDiv.innerHTML = '<p style="margin-bottom:1rem;color:#64748b;">' + {{ _("Enter Code displayed in OTP App.") | tojson }} + '</p>';
	} else {
		otpDiv.innerHTML = '<p style="margin-bottom:1rem;color:#64748b;">' + {{ _("OTP setup using OTP App was not completed. Please contact Administrator.") | tojson }} + '</p>';
	}
};

var continue_sms = function(setup, prompt) {
	request_otp();
	var otpDiv = document.getElementById('otp_div');
	if (!otpDiv) return;

	if (setup) {
		otpDiv.innerHTML = '<p style="margin-bottom:1rem;color:#64748b;">' + (prompt || '') + '</p>';
	} else {
		otpDiv.innerHTML = '<p style="margin-bottom:1rem;color:#64748b;">' + (prompt || {{ _("SMS was not sent. Please contact Administrator.") | tojson }}) + '</p>';
	}
};

var continue_email = function(setup, prompt) {
	request_otp();
	var otpDiv = document.getElementById('otp_div');
	if (!otpDiv) return;

	if (setup) {
		otpDiv.innerHTML = '<p style="margin-bottom:1rem;color:#64748b;">' + (prompt || '') + '</p>';
	} else {
		otpDiv.innerHTML = '<p style="margin-bottom:1rem;color:#64748b;">' + (prompt || {{ _("Verification code email not sent. Please contact Administrator.") | tojson }}) + '</p>';
	}
};

// ============ Initialize ============
frappe.ready(function() {
	login.bind_events();
	login.route();
});
