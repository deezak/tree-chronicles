import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import PolaroidFocus from "./PolaroidFocus";

const marker = { id: "rome", caption: "Rome", article: { title: "Roman days" } };

afterEach(() => jest.restoreAllMocks());

function setup() {
  const source = document.createElement("button");
  const onOpen = jest.fn();
  const onClosed = jest.fn();
  const view = render(
    <PolaroidFocus marker={marker} source={source} onOpen={onOpen} onClosed={onClosed} />
  );
  const card = screen.getByRole("button", { name: "Read article: Roman days" });
  return { ...view, source, card, onOpen, onClosed };
}

// jsdom has no TransitionEvent, so propertyName has to be attached by hand.
function endTransform(element) {
  const event = new Event("transitionend", { bubbles: true });
  event.propertyName = "transform";
  fireEvent(element, event);
}

test("opens the article when the enlarged polaroid is clicked", () => {
  const { card, onOpen, onClosed } = setup();

  fireEvent.click(card);

  expect(onOpen).toHaveBeenCalledTimes(1);
  expect(onClosed).not.toHaveBeenCalled();
});

test("waits for the photo to load before moving the polaroid off the globe", () => {
  const source = document.createElement("button");
  render(
    <PolaroidFocus marker={{ ...marker, image: "rome.jpg" }} source={source} />
  );
  expect(source.style.visibility).toBe("");

  fireEvent.load(screen.getByRole("img", { hidden: true }));
  expect(source.style.visibility).toBe("hidden");
});

test.each([
  ["slightly too long", () => 2, (size) => (size < 34 ? 1 : 2), 34],
  ["very long", () => 3, (size) => (size < 25 ? 2 : 3), 24.9],
])("gives a %s title two lines", (_, __, linesAt, expected) => {
  const proto = HTMLElement.prototype;
  jest.spyOn(proto, "scrollWidth", "get").mockReturnValue(500);
  jest.spyOn(proto, "clientWidth", "get").mockReturnValue(200);
  jest.spyOn(proto, "offsetHeight", "get").mockImplementation(function () {
    const size = parseFloat(this.style.fontSize);
    return size * (linesAt(size) * 1.1 + 0.4);
  });
  const computedStyle = window.getComputedStyle;
  jest.spyOn(window, "getComputedStyle").mockImplementation((element) =>
    element.tagName === "SPAN" ? { fontSize: "34px", getPropertyValue: () => "" } : computedStyle(element)
  );

  setup();
  const title = screen.getByText("Roman days");
  expect(title).toHaveClass("is-long");
  expect(parseFloat(title.style.fontSize)).toBeCloseTo(expected);
});

test("leaves a title that fits on one line alone", () => {
  setup();
  expect(screen.getByText("Roman days")).not.toHaveClass("is-long");
});

test.each([
  ["clicking outside", () => fireEvent.click(screen.getByRole("button", { name: "Put polaroid back" }))],
  ["pressing Escape", () => fireEvent.keyDown(window, { key: "Escape" })],
])("returns to the globe after %s", (_, dismiss) => {
  const { card, source, onOpen, onClosed, unmount } = setup();
  expect(source.style.visibility).toBe("hidden");

  // The opening animation finishing must not dismiss the polaroid.
  endTransform(card);
  expect(onClosed).not.toHaveBeenCalled();

  dismiss();
  expect(onClosed).not.toHaveBeenCalled();

  endTransform(card);
  expect(onClosed).toHaveBeenCalledTimes(1);
  expect(onOpen).not.toHaveBeenCalled();

  unmount();
  expect(source.style.visibility).toBe("");
});
