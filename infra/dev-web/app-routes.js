// CloudFront Function (viewer request) for the dev site.
// The Expo app lives under /app/ and is one page: /app/index.html draws every screen.
// So a screen address like /app/requests/SS-2026-ABC123 is served that page, and files
// (anything whose last part has a dot, like /app/_expo/static/js/web/entry.js) are served as they are.
// Everything outside /app/ (the prototype at /) is not touched.
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  if (uri === '/app' || uri === '/app/') {
    request.uri = '/app/index.html';
  } else if (uri.indexOf('/app/') === 0) {
    var last = uri.substring(uri.lastIndexOf('/') + 1);
    if (last.indexOf('.') === -1) request.uri = '/app/index.html';
  }
  return request;
}
