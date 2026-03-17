/**
 * Purpose: Provide reusable click-outside handler for dropdowns/panels.
 * Used by: Chat, Training, and other dropdown/popup controls.
 * Created for: Avoid duplicating DOM outside-click wiring in views.
 */
import { onMounted, onUnmounted, unref } from "vue";

const resolveElements = (targets) => {
  const source = typeof targets === "function" ? targets() : targets;
  const list = Array.isArray(source) ? source : [source];

  return list
    .map((target) => {
      const resolved = unref(target);
      return resolved instanceof Element ? resolved : null;
    })
    .filter(Boolean);
};

export function useClickOutside(targets, handler, options = {}) {
  const eventName = options.eventName || "click";
  const listenerOptions = options.listenerOptions || false;
  const isActive = options.isActive;

  let mousedownTarget = null; //track the element where the mouse was pressed down

  const onMousedown = (event) => {
    mousedownTarget = event.target;
  };

  const onDocumentEvent = (event) => {
    if (typeof handler !== "function") {
      return;
    }

    if (typeof isActive === "function" && !isActive()) {
      return;
    }

    const targetNode = event.target;
    if (!(targetNode instanceof Node)) {
      return;
    }

    const elements = resolveElements(targets);
    // When no explicit targets are provided, treat as global outside listener.
    // Several views pass [] and run their own contains() checks inside handler.
    if (elements.length === 0) {
      handler(event);
      return;
    }

    const clickedInside = elements.some((element) => element.contains(targetNode));
    if (clickedInside) {
      return;
    }
    // if user press mouse inside and release outside, it should not close the dropdown
    // Check if the mousedown was also outside.
    // This prevents accidental closure when selecting text and releasing the mouse outside.
    if (mousedownTarget instanceof Node) {
      const mousedownInside = elements.some((element) => element.contains(mousedownTarget));
      if (mousedownInside) {
        return;
      }
    }

    handler(event);
  };
  //add and remove event listeners
  onMounted(() => {
    document.addEventListener("mousedown", onMousedown, listenerOptions);
    document.addEventListener(eventName, onDocumentEvent, listenerOptions);
  });

  onUnmounted(() => {
    document.removeEventListener("mousedown", onMousedown, listenerOptions);
    document.removeEventListener(eventName, onDocumentEvent, listenerOptions);
  });
}
