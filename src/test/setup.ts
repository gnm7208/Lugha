import '@testing-library/jest-dom/vitest'

// jsdom has no modal dialogs. This is enough to show and hide one.
HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
  this.open = true
}
HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
  this.open = false
}
