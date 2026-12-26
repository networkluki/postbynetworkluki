// Image lightbox for article hero images.
// Loaded as an external file so it complies with the strict
// Content-Security-Policy (script-src 'self'; no inline scripts). Transforms are
// set through element.style (CSSOM), which style-src does not restrict.
//
// Progressive enhancement: each hero is wrapped in <a data-lightbox href="...">.
// Without JavaScript the link opens the image directly. With it, the image opens
// centred over a dark backdrop and can be zoomed with the mouse wheel, the
// buttons, a double-click / double-tap, the + and - keys, or a two-finger pinch.
// When zoomed in, the image can be dragged.
(function () {
	"use strict";

	var links = document.querySelectorAll("a[data-lightbox]");
	if (!links.length || typeof HTMLDialogElement !== "function") { return; }

	var MIN_SCALE = 1;
	var MAX_SCALE = 8;
	var STEP = 1.5; // zoom factor per button press / key press
	var TAP_SLOP = 6; // pixels a pointer may move and still count as a tap

	// --- Build the dialog once ---
	var dialog = document.createElement("dialog");
	dialog.className = "lightbox";
	dialog.setAttribute("aria-label", "Image viewer");

	var stage = document.createElement("div");
	stage.className = "lightbox__stage";

	var img = document.createElement("img");
	img.className = "lightbox__img";
	img.alt = "";
	img.draggable = false;
	stage.appendChild(img);

	var bar = document.createElement("div");
	bar.className = "lightbox__bar";

	function makeButton(label, text, cls) {
		var b = document.createElement("button");
		b.type = "button";
		b.className = "lightbox__btn" + (cls ? " " + cls : "");
		b.setAttribute("aria-label", label);
		b.textContent = text;
		bar.appendChild(b);
		return b;
	}

	var btnOut = makeButton("Zoom out", "\u2212");
	var btnReset = makeButton("Reset zoom", "100%", "lightbox__btn--level");
	var btnIn = makeButton("Zoom in", "+");
	var btnClose = makeButton("Close", "\u00d7", "lightbox__btn--close");

	dialog.appendChild(stage);
	dialog.appendChild(bar);
	document.body.appendChild(dialog);

	// --- Transform state ---
	var scale = 1;
	var tx = 0;
	var ty = 0;

	function render(animate) {
		img.classList.toggle("is-animating", !!animate);
		img.style.transform = "translate(" + tx + "px," + ty + "px) scale(" + scale + ")";
		img.classList.toggle("is-zoomed", scale > 1);
		btnReset.textContent = Math.round(scale * 100) + "%";
		btnOut.disabled = scale <= MIN_SCALE;
		btnIn.disabled = scale >= MAX_SCALE;
	}

	// Keep the image from being dragged completely out of view.
	function clampPan() {
		var w = img.offsetWidth * scale;
		var h = img.offsetHeight * scale;
		var maxX = Math.max(0, (w - stage.clientWidth) / 2 + stage.clientWidth * 0.25);
		var maxY = Math.max(0, (h - stage.clientHeight) / 2 + stage.clientHeight * 0.25);
		if (scale <= 1) { maxX = 0; maxY = 0; }
		tx = Math.max(-maxX, Math.min(maxX, tx));
		ty = Math.max(-maxY, Math.min(maxY, ty));
	}

	// Zoom to `next`, keeping the point (clientX, clientY) fixed on screen.
	function zoomTo(next, clientX, clientY, animate) {
		next = Math.max(MIN_SCALE, Math.min(MAX_SCALE, next));
		var rect = stage.getBoundingClientRect();
		var px = (clientX === undefined ? rect.left + rect.width / 2 : clientX) - (rect.left + rect.width / 2);
		var py = (clientY === undefined ? rect.top + rect.height / 2 : clientY) - (rect.top + rect.height / 2);
		var ratio = next / scale;
		tx = px - (px - tx) * ratio;
		ty = py - (py - ty) * ratio;
		scale = next;
		if (scale === 1) { tx = 0; ty = 0; }
		clampPan();
		render(animate);
	}

	function reset(animate) {
		scale = 1; tx = 0; ty = 0;
		render(animate);
	}

	// --- Open / close ---
	var opener = null;

	function open(link) {
		var source = link.querySelector("img");
		opener = link;
		reset(false);
		img.src = link.getAttribute("href");
		img.alt = source ? source.alt : "";
		document.documentElement.classList.add("lightbox-open");
		dialog.showModal();
		btnClose.focus();
	}

	function close() {
		if (dialog.open) { dialog.close(); }
	}

	dialog.addEventListener("close", function () {
		document.documentElement.classList.remove("lightbox-open");
		img.removeAttribute("src");
		if (opener) { opener.focus(); opener = null; }
	});

	Array.prototype.forEach.call(links, function (link) {
		link.addEventListener("click", function (ev) {
			// Let modified clicks (new tab, etc.) behave like a normal link.
			if (ev.button !== 0 || ev.metaKey || ev.ctrlKey || ev.shiftKey || ev.altKey) { return; }
			ev.preventDefault();
			open(link);
		});
	});

	btnClose.addEventListener("click", close);
	btnIn.addEventListener("click", function () { zoomTo(scale * STEP, undefined, undefined, true); });
	btnOut.addEventListener("click", function () { zoomTo(scale / STEP, undefined, undefined, true); });
	btnReset.addEventListener("click", function () { reset(true); });

	// Escape is handled natively by <dialog>. Add keyboard zoom.
	dialog.addEventListener("keydown", function (ev) {
		if (ev.key === "+" || ev.key === "=") { ev.preventDefault(); zoomTo(scale * STEP, undefined, undefined, true); }
		else if (ev.key === "-" || ev.key === "_") { ev.preventDefault(); zoomTo(scale / STEP, undefined, undefined, true); }
		else if (ev.key === "0") { ev.preventDefault(); reset(true); }
	});

	// --- Mouse wheel / trackpad zoom ---
	stage.addEventListener("wheel", function (ev) {
		ev.preventDefault();
		// deltaY is normalised to a smooth factor; works for wheels and trackpads.
		var factor = Math.exp(-ev.deltaY * (ev.deltaMode === 1 ? 0.05 : 0.002));
		zoomTo(scale * factor, ev.clientX, ev.clientY, false);
	}, { passive: false });

	// --- Pointer handling: drag to pan, pinch to zoom, tap / double-tap ---
	var pointers = new Map();
	var pinchStart = null; // { dist, scale }
	var downX = 0;
	var downY = 0;
	var moved = false;
	var downOnImage = false;
	var lastTap = 0;

	function distance() {
		var p = Array.from(pointers.values());
		return Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
	}

	function midpoint() {
		var p = Array.from(pointers.values());
		return { x: (p[0].x + p[1].x) / 2, y: (p[0].y + p[1].y) / 2 };
	}

	stage.addEventListener("pointerdown", function (ev) {
		if (ev.pointerType === "mouse" && ev.button !== 0) { return; }
		pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
		try { stage.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
		if (pointers.size === 1) {
			downX = ev.clientX;
			downY = ev.clientY;
			moved = false;
			downOnImage = ev.target === img;
		} else if (pointers.size === 2) {
			pinchStart = { dist: distance(), scale: scale };
			moved = true; // a pinch is never a tap
		}
		img.classList.add("is-dragging");
	});

	stage.addEventListener("pointermove", function (ev) {
		var prev = pointers.get(ev.pointerId);
		if (!prev) { return; }
		var dx = ev.clientX - prev.x;
		var dy = ev.clientY - prev.y;
		pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
		if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > TAP_SLOP) { moved = true; }

		if (pointers.size === 2 && pinchStart) {
			var mid = midpoint();
			zoomTo(pinchStart.scale * (distance() / pinchStart.dist), mid.x, mid.y, false);
		} else if (pointers.size === 1 && scale > 1) {
			tx += dx;
			ty += dy;
			clampPan();
			render(false);
		}
	});

	function pointerEnd(ev) {
		if (!pointers.has(ev.pointerId)) { return; }
		pointers.delete(ev.pointerId);
		try { stage.releasePointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
		if (pointers.size < 2) { pinchStart = null; }
		if (pointers.size > 0) { return; }
		img.classList.remove("is-dragging");
		if (ev.type === "pointercancel" || moved) { return; }

		// A tap or click without movement.
		if (!downOnImage) { close(); return; } // tap on the dark backdrop closes
		var now = Date.now();
		if (now - lastTap < 300) {
			lastTap = 0;
			if (scale > 1) { reset(true); } else { zoomTo(2.5, ev.clientX, ev.clientY, true); }
		} else {
			lastTap = now;
			// Mouse: a single click on the image toggles zoom directly.
			if (ev.pointerType === "mouse") {
				lastTap = 0;
				if (scale > 1) { reset(true); } else { zoomTo(2.5, ev.clientX, ev.clientY, true); }
			}
		}
	}

	stage.addEventListener("pointerup", pointerEnd);
	stage.addEventListener("pointercancel", pointerEnd);

	// Re-fit when the viewport changes (rotation, resize).
	window.addEventListener("resize", function () {
		if (dialog.open) { clampPan(); render(false); }
	});
})();
