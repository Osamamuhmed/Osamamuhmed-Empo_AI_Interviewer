// Minimal shim for the optional `encoding` dependency used by node-fetch.
// It is only needed so the bundler can resolve the module.
module.exports = {
  convert(value) {
    return value
  },
}
