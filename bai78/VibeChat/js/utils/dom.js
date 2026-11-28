/**
 * Safe DOM helpers & progressive enhancement utilities.
 * Always inserts user text via textContent — never innerHTML.
 */

export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);

  for (const [key, value] of Object.entries(attrs || {})) {
    if (value === undefined || value === null || value === false) continue;
    if (key === 'className') {
      node.className = value;
    } else if (key === 'dataset' && typeof value === 'object') {
      for (const [dKey, dVal] of Object.entries(value)) {
        if (dVal !== undefined && dVal !== null) {
          node.dataset[dKey] = String(dVal);
        }
      }
    } else if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else if (value === true) {
      node.setAttribute(key, '');
    } else {
      node.setAttribute(key, String(value));
    }
  }

  for (const child of children.flat()) {
    if (child === undefined || child === null || child === false) continue;
    if (child instanceof Node) {
      node.appendChild(child);
    } else {
      node.appendChild(document.createTextNode(String(child)));
    }
  }

  return node;
}

export function clearNode(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}

/**
 * Fallback light-dismiss for <dialog closedby="any"> on browsers without closedBy support (e.g. Safari).
 * Tests pointer coordinates against getBoundingClientRect() on both pointerdown and pointerup
 * so text-selection drags ending outside do not accidentally close the dialog.
 */
export function setupDialogLightDismissFallback(root = document) {
  if (typeof HTMLDialogElement === 'undefined') return;
  if ('closedBy' in HTMLDialogElement.prototype) return;

  const isOutside = (event, dialog) => {
    const rect = dialog.getBoundingClientRect();
    return (
      event.clientX < rect.left ||
      event.clientX > rect.right ||
      event.clientY < rect.top ||
      event.clientY > rect.bottom
    );
  };

  for (const dialog of root.querySelectorAll('dialog[closedby="any"]')) {
    if (dialog.dataset.lightDismissBound === 'true') continue;
    dialog.dataset.lightDismissBound = 'true';

    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (event) => {
      pressedOutside = isOutside(event, dialog);
    });
    dialog.addEventListener('pointerup', (event) => {
      if (pressedOutside && isOutside(event, dialog)) {
        dialog.close();
      }
      pressedOutside = false;
    });
  }
}

/**
 * Synchronizes ARIA states (aria-invalid, dynamic aria-describedby, and polite live-region announcements)
 * with CSS :user-invalid (with JS fallback for older browsers lacking :user-invalid).
 */
export function initAccessibleValidation(root = document) {
  const supportsUserInvalid =
    typeof CSS !== 'undefined' && typeof CSS.supports === 'function'
      ? CSS.supports('selector(:user-invalid)')
      : false;

  const dirtyState = new WeakMap();
  const flagged = new WeakSet();
  const announced = new WeakSet();

  let announcer = document.getElementById('vibechat-form-announcer');
  if (!announcer) {
    announcer = document.createElement('div');
    announcer.id = 'vibechat-form-announcer';
    announcer.setAttribute('aria-live', 'polite');
    announcer.className = 'visually-hidden';
    document.body.appendChild(announcer);
  }

  let announceTimer = null;
  let announcedField = null;

  const linkError = (input, shown) => {
    const errorId = input.dataset?.error;
    if (!errorId) return;
    const ids = (input.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) {
      input.setAttribute('aria-describedby', ids.join(' '));
    } else {
      input.removeAttribute('aria-describedby');
    }
  };

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    copy.querySelectorAll('[role="img"][aria-label]').forEach((n) => {
      n.replaceWith(`${n.getAttribute('aria-label')}: `);
    });
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };

  const announceError = (input) => {
    const errorEl = input.dataset?.error ? document.getElementById(input.dataset.error) : null;
    if (!errorEl) return;
    const label = input.labels?.[0] ? `${spokenText(input.labels[0])}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = input;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(errorEl);
    }, 400);
  };

  const syncAria = (input, announce = false) => {
    if (!input?.matches?.('input, select, textarea')) return;

    const invalid = supportsUserInvalid
      ? input.matches(':user-invalid')
      : input.classList.contains('user-invalid-fallback');

    if (invalid) {
      if (announce && !announced.has(input)) {
        announceError(input);
        announced.add(input);
      }
      input.setAttribute('aria-invalid', 'true');
      linkError(input, true);
      flagged.add(input);
    } else if (flagged.has(input) || input.getAttribute('aria-invalid') !== 'true') {
      input.setAttribute('aria-invalid', 'false');
      linkError(input, false);
      flagged.delete(input);
      announced.delete(input);
      if (announcedField === input) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  const updateFallbackClasses = (input) => {
    if (supportsUserInvalid || !input?.validity) return;
    const isValid = input.validity.valid;
    input.classList.toggle('user-invalid-fallback', !isValid);
    input.classList.toggle('user-valid-fallback', isValid);
  };

  root.querySelectorAll('input, select, textarea').forEach((input) => {
    if (!input.hasAttribute('aria-invalid')) {
      input.setAttribute('aria-invalid', 'false');
    }
  });

  root.addEventListener(
    'blur',
    (event) => {
      const target = event.target;
      if (!target?.matches?.('input, select, textarea')) return;
      if (!supportsUserInvalid) {
        const state = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
        state.hasBlurred = true;
        dirtyState.set(target, state);
        if (state.hasInteracted) updateFallbackClasses(target);
      }
      syncAria(target, true);
    },
    true,
  );

  root.addEventListener('input', (event) => {
    const target = event.target;
    if (!target?.matches?.('input, select, textarea')) return;
    if (!supportsUserInvalid) {
      const state = dirtyState.get(target) || { hasInteracted: false, hasBlurred: false };
      state.hasInteracted = true;
      dirtyState.set(target, state);
      if (state.hasBlurred) updateFallbackClasses(target);
    }
    if (target.hasAttribute('aria-invalid')) {
      syncAria(target, false);
    }
  });

  root.addEventListener(
    'invalid',
    (event) => {
      const target = event.target;
      if (!target?.matches?.('input, select, textarea')) return;
      if (!supportsUserInvalid) {
        dirtyState.set(target, { hasInteracted: true, hasBlurred: true });
        updateFallbackClasses(target);
      }
      announced.add(target);
      syncAria(target, false);
    },
    true,
  );

  root.addEventListener(
    'reset',
    (event) => {
      const form = event.target;
      setTimeout(() => {
        for (const control of form?.elements || []) {
          dirtyState.delete(control);
          control.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          syncAria(control, false);
        }
      }, 0);
    },
    true,
  );
}
